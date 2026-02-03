
import { RoomInput, RoomRequirements, CoreSystemRequirements, InfrastructurePlan, CatalogProduct, BOMLineItem, Warning, ProjectPreferences } from '../types';
import { ROOM_PROFILES, SYSTEM_RULES, SPEC_TYPES } from '../constants';

// 1. Derive Room Requirements
export const deriveRoomRequirements = (room: RoomInput): { reqs: RoomRequirements; warnings: Warning[] } => {
  const warnings: Warning[] = [];
  const profile = ROOM_PROFILES[room.type] || ROOM_PROFILES['Bedroom']; // Fallback
  const { area_m2, toggles, overrides } = room;

  // Helpers
  const calc = (min: number, factor: number, enabled: boolean) => {
    if (!enabled) return 0;
    if (factor === 0) return min; // Avoid div by zero
    return Math.max(min, Math.ceil(area_m2 / factor));
  };
  
  const calcDensity = (min: number, density: number, enabled: boolean) => {
    if (!enabled) return 0;
    return Math.max(min, Math.ceil(area_m2 * density));
  };

  const calculated: RoomRequirements = {
    lightingGroups: calc(profile.minLightingGroups, profile.lightGroupAreaFactor, toggles.lighting && !toggles.dali_only),
    daliFixtures: calcDensity(profile.minDaliFixtures, profile.daliFixtureDensity, toggles.dali),
    dimmingChannels: 0, // Calculated below
    shutterMotors: calcDensity(profile.minShutterMotors, profile.shutterMotorDensity, toggles.shutters),
    sensors: calc(profile.minSensors, profile.sensorCoverageArea, toggles.sensors),
    keypads: calc(profile.minKeypads, profile.keypadCoverageArea, toggles.keypads),
    wifiAPs: calc(profile.minAPs, profile.wifiCoverageArea, toggles.wifi),
    hvacZones: calc(profile.minHvacZones, profile.hvacZoneAreaFactor, toggles.climate)
  };

  // Dimming logic
  if (toggles.dimming && calculated.lightingGroups > 0) {
    calculated.dimmingChannels = Math.max(
      profile.minDimmingChannels, 
      Math.ceil(calculated.lightingGroups * profile.dimmingShare)
    );
  }

  // Apply Overrides
  const finalReqs: RoomRequirements = { ...calculated, ...overrides };

  return { reqs: finalReqs, warnings };
};

// 2. Aggregate System Requirements
export const aggregateRequirements = (roomReqs: RoomRequirements[]): CoreSystemRequirements => {
  return roomReqs.reduce((acc, curr) => ({
    totalLightingGroups: acc.totalLightingGroups + curr.lightingGroups,
    totalDaliFixtures: acc.totalDaliFixtures + curr.daliFixtures,
    totalDimmingChannels: acc.totalDimmingChannels + curr.dimmingChannels,
    totalShutterMotors: acc.totalShutterMotors + curr.shutterMotors,
    totalSensors: acc.totalSensors + curr.sensors,
    totalKeypads: acc.totalKeypads + curr.keypads,
    totalWifiAPs: acc.totalWifiAPs + curr.wifiAPs,
    totalHvacZones: acc.totalHvacZones + curr.hvacZones
  }), {
    totalLightingGroups: 0, totalDaliFixtures: 0, totalDimmingChannels: 0, totalShutterMotors: 0,
    totalSensors: 0, totalKeypads: 0, totalWifiAPs: 0, totalHvacZones: 0
  });
};

// 3. Plan Infrastructure (KNX Lines, PSUs, DALI Gateways)
export const planInfrastructure = (sysReqs: CoreSystemRequirements, catalog: CatalogProduct[]): { plan: InfrastructurePlan; warnings: Warning[] } => {
  const warnings: Warning[] = [];

  // DALI Planning
  const usableDaliPerLine = Math.floor(SYSTEM_RULES.dali.maxAddressesPerLine * (1 - SYSTEM_RULES.dali.safetyMargin));
  const requiredDaliLines = Math.ceil(sysReqs.totalDaliFixtures / usableDaliPerLine);

  // KNX Device Count Estimate
  // This is a heuristic. Actual count depends on product selection (e.g. 1 8-fold actuator vs 2 4-fold).
  // We do a rough pass:
  // Actuators approx:
  const relayActs = Math.ceil(sysReqs.totalLightingGroups / 8); 
  const dimActs = Math.ceil(sysReqs.totalDimmingChannels / 4);
  const blindActs = Math.ceil(sysReqs.totalShutterMotors / 4);
  const hvacActs = sysReqs.totalHvacZones; // Assuming 1 controller per zone or distributed
  
  const estimatedKnxDevices = 
    relayActs + dimActs + blindActs + hvacActs + 
    sysReqs.totalSensors + sysReqs.totalKeypads + 
    Math.ceil(requiredDaliLines / 2); // Gateways (approx 2 lines per gateway)

  // KNX Line Planning
  const knxLines = Math.max(1, Math.ceil(estimatedKnxDevices / SYSTEM_RULES.knx.maxDevicesPerLine));
  const requiredPsuCurrent = knxLines * 640; // Defaulting to 640mA per line rule-of-thumb
  
  const cableMeters = estimatedKnxDevices * SYSTEM_RULES.cabling.metersPerDevice;

  return {
    plan: {
      daliLines: requiredDaliLines,
      knxLines,
      requiredPsuCurrent_mA: requiredPsuCurrent,
      couplers: Math.max(0, knxLines - 1),
      ipRouters: knxLines > 0 ? 1 : 0,
      cableMeters
    },
    warnings
  };
};

// 4. Match Products to Requirements
export const matchProducts = (
  sysReqs: CoreSystemRequirements, 
  infra: InfrastructurePlan, 
  catalog: CatalogProduct[],
  preferences: ProjectPreferences = { brandOverrides: {} }
): { bom: BOMLineItem[]; warnings: Warning[] } => {
  const bom: BOMLineItem[] = [];
  const warnings: Warning[] = [];

  const findBestProduct = (specType: string, minCap: number = 1): CatalogProduct | undefined => {
    const candidates = catalog.filter(p => p.specType === specType && p.retailPriceAED !== null);
    
    // Sort logic: 
    // 1. Preferred Brand (Global or Override)
    // 2. Price (Low to High)
    
    const preferredBrand = preferences.brandOverrides[specType] || preferences.globalBrand;
    
    candidates.sort((a, b) => {
      // Priority 1: Brand
      if (preferredBrand) {
        const aIsPref = a.brand === preferredBrand;
        const bIsPref = b.brand === preferredBrand;
        if (aIsPref && !bIsPref) return -1;
        if (!aIsPref && bIsPref) return 1;
      }
      
      // Priority 2: Price
      return (a.retailPriceAED || 0) - (b.retailPriceAED || 0);
    });
    
    // Filter for capacity if required (e.g. PSU)
    if (specType === 'knx_power_supply') {
        return candidates.find(p => (p.knxPsuBusOutput_mA || 0) >= minCap) || candidates[candidates.length - 1];
    }
    return candidates[0];
  };

  const addLine = (subsystem: string, label: string, reqQty: number, specType: string, capFn: (p: CatalogProduct) => number) => {
    if (reqQty <= 0) return;
    
    const product = findBestProduct(specType);
    if (!product) {
      warnings.push({ id: `no-prod-${specType}`, severity: 'blocking', scope: 'catalog', message: `No product found for ${specType}` });
      bom.push({
        id: specType, subsystem, requirementLabel: label, requiredQty: reqQty, qty: 0, unitPrice: 0, totalPrice: 0,
        formula: 'Product missing', selectionReason: 'Error', warnings: ['Missing Product']
      });
      return;
    }

    const preferredBrand = preferences.brandOverrides[specType] || preferences.globalBrand;
    const isPreferred = preferredBrand && product.brand === preferredBrand;

    const capacity = Math.max(1, capFn(product));
    const qty = Math.ceil(reqQty / capacity);
    
    bom.push({
      id: product.sku,
      subsystem,
      requirementLabel: label,
      requiredQty: reqQty,
      selectedProduct: product,
      qty,
      unitPrice: product.retailPriceAED || 0,
      totalPrice: qty * (product.retailPriceAED || 0),
      formula: `ceil(${reqQty} / ${capacity})`,
      selectionReason: isPreferred ? `Preferred Brand (${product.brand})` : 'Lowest Price Default',
      warnings: []
    });
  };

  // --- Lighting ---
  addLine('Lighting', 'Relay Circuits', sysReqs.totalLightingGroups - sysReqs.totalDimmingChannels, 'knx_relay_actuator', p => p.channelsOutput || p.channels || 4);
  addLine('Lighting', 'Dimming Channels', sysReqs.totalDimmingChannels, 'knx_phase_dimmer', p => p.channelsOutput || p.channels || 4);
  
  // --- DALI ---
  // Special case for DALI gateways: match lines
  if (infra.daliLines > 0) {
      const daliGw = findBestProduct('knx_dali_gateway');
      if (daliGw) {
          const linesPerGw = daliGw.daliLines || 1;
          const qty = Math.ceil(infra.daliLines / linesPerGw);
          const preferredBrand = preferences.brandOverrides['knx_dali_gateway'] || preferences.globalBrand;
          
          bom.push({
              id: daliGw.sku, subsystem: 'DALI', requirementLabel: 'DALI Gateways', requiredQty: infra.daliLines,
              selectedProduct: daliGw, qty, unitPrice: daliGw.retailPriceAED || 0, totalPrice: qty * (daliGw.retailPriceAED || 0),
              formula: `ceil(${infra.daliLines} lines / ${linesPerGw})`, 
              selectionReason: (preferredBrand && daliGw.brand === preferredBrand) ? `Preferred Brand` : 'Lowest Price',
              warnings: []
          });
      }
  }

  // --- Shading ---
  addLine('Shading', 'Shutter Motors', sysReqs.totalShutterMotors, 'knx_blind_actuator', p => {
      // Blind actuators usually consume 2 relay channels per motor
      // Our CSV logic in loader might have normalized this, but let's be safe
      const rawCh = p.channelsOutput || p.channels || 4;
      return Math.floor(rawCh / 2); 
  });

  // --- HVAC ---
  addLine('HVAC', 'Fan Coil Zones', sysReqs.totalHvacZones, 'knx_fancoil_controller', p => 1); // Assuming 1 controller per zone
  addLine('HVAC', 'Thermostats', sysReqs.totalHvacZones, 'knx_room_thermostat', p => 1);

  // --- Sensors ---
  addLine('Sensors', 'Presence Detectors', sysReqs.totalSensors, 'knx_presence_detector', p => 1);

  // --- UI ---
  addLine('UI', 'Keypads', sysReqs.totalKeypads, 'knx_wall_keypad', p => 1);

  // --- Network ---
  addLine('Network', 'Access Points', sysReqs.totalWifiAPs, 'network_access_point', p => 1);

  // --- Infrastructure ---
  if (infra.knxLines > 0) {
      // PSUs
      const psu = findBestProduct('knx_power_supply', 640);
      if (psu) {
          const cap = psu.knxPsuBusOutput_mA || 640;
          // We need total current for the system roughly
          const totalCurrent = infra.knxLines * 640; 
          const qty = Math.ceil(totalCurrent / cap);
           bom.push({
              id: psu.sku, subsystem: 'Infrastructure', requirementLabel: 'KNX Power Supplies', requiredQty: totalCurrent,
              selectedProduct: psu, qty, unitPrice: psu.retailPriceAED || 0, totalPrice: qty * (psu.retailPriceAED || 0),
              formula: `ceil(${totalCurrent}mA / ${cap}mA)`, selectionReason: 'Capacity Match', warnings: []
          });
      }
      
      // Routers
      if (infra.ipRouters > 0) {
          addLine('Infrastructure', 'IP Router', infra.ipRouters, 'knx_ip_router', p => 1);
      }
      
      // Couplers
      if (infra.couplers > 0) {
          addLine('Infrastructure', 'Line Couplers', infra.couplers, 'knx_line_coupler', p => 1);
      }
      
      // Cable
      const cable = findBestProduct('knx_bus_cable');
      if (cable) {
          const reelLength = cable.channels || 100; 
          const reels = Math.ceil(infra.cableMeters / reelLength);
          bom.push({
              id: cable.sku, subsystem: 'Infrastructure', requirementLabel: `KNX Cable (${infra.cableMeters}m)`, requiredQty: infra.cableMeters,
              selectedProduct: cable, qty: reels, unitPrice: cable.retailPriceAED || 0, totalPrice: reels * (cable.retailPriceAED || 0),
              formula: `ceil(${infra.cableMeters}m / ${reelLength}m reel)`, selectionReason: 'Standard Cable', warnings: []
          });
      }
  }

  return { bom, warnings };
};

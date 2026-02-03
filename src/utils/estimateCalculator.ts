
import { CsvProduct, EstimateData, EstimateLineItem, EstimateSection, SystemRequirements, InteractiveLineItem, InteractiveSection, GlobalSettings, CalculationRules, ProjectScope } from "../types";
import { getAllFunctionalItems, getItemsForSection, FunctionalItem, functionalItemToCsvProduct, SECTION_TO_CATEGORY_MAP } from "../data/functionalItems";
import "../data/functionalItemsData"; // Ensure database is initialized

const getDeviceCapacity = (product: CsvProduct): number => {
  const channels = Number(product.Channels || 0);
  const daliAddr = Number(product.DaliMaxAddresses || 0);
  const current = Number(product.Current_mA || product.KnxPsuBusOutput_mA || 0);

  if (product.SpecType === 'knx_blind_actuator') {
    if (channels > 0) return Math.floor(channels / 2);
    return 1;
  }
  
  if (product.SpecType === 'knx_power_supply') {
    if (current > 0) return current;
    return 640;
  }
  
  if (product.SpecType === 'knx_dali_gateway') {
    if (daliAddr > 0) return daliAddr;
    return 64;
  }

  if (channels > 0) return channels;
  return 1;
};

const isPreferredBrand = (brand: string | undefined, preferredBrands: string[]): boolean => {
  if (!brand || !preferredBrands || preferredBrands.length === 0) return false;
  const b = brand.trim().toLowerCase();
  return preferredBrands.some(pref => pref.trim().toLowerCase() === b);
};

// Get catalog items for a section (for the item picker)
export const getCatalogItemsForSection = (sectionId: string): CsvProduct[] => {
  const functionalItems = getItemsForSection(sectionId);
  return functionalItems.map(item => functionalItemToCsvProduct(item));
};

// Get all functional items as CsvProduct format for compatibility
export const getAllCatalogItems = (): CsvProduct[] => {
  const functionalItems = getAllFunctionalItems();
  return functionalItems.map(item => functionalItemToCsvProduct(item));
};

// Get section categories for filtering
export const getSectionCategories = (sectionId: string): string[] => {
  return SECTION_TO_CATEGORY_MAP[sectionId] || [];
};

const SECTION_SCOPE_MAP: Record<string, keyof ProjectScope> = {
  lighting: 'lightingControl',
  shading: 'shading',
  hvac: 'climate',
  sensors: 'security',
  ui: 'ui',
  audio: 'audio',
  network: 'network',
  electrical: 'sockets',
  infra: 'infrastructure'
};

const isSectionInScope = (sectionId: string, scope: ProjectScope): boolean => {
  const scopeKey = SECTION_SCOPE_MAP[sectionId];
  if (!scopeKey) return true;
  return scope[scopeKey];
};

export const generateInteractiveEstimate = (
  requirements: SystemRequirements,
  productDatabase: CsvProduct[],
  settings: GlobalSettings,
  rules: CalculationRules
): InteractiveSection[] => {
  
  const sections: InteractiveSection[] = [];
  let runningId = 1;
  let totalKnxDevices = 0;

  const MAX_KNX_PER_LINE = rules.maxKnxPerLine;
  const SAFETY_MARGIN = rules.safetyMargin / 100;
  const SAFE_KNX_LIMIT = Math.floor(MAX_KNX_PER_LINE * (1 - SAFETY_MARGIN));
  
  const findProducts = (specType: string): { all: CsvProduct[], best: CsvProduct, filterLog: string } => {
    const matches = productDatabase.filter(p => p.SpecType === specType);
    
    // 1. Check for Global Standard Product
    const standardSku = settings.standardProducts?.[specType];
    let standardProduct: CsvProduct | undefined;
    
    if (standardSku) {
       standardProduct = matches.find(p => p.SKU === standardSku);
    }

    const sorted = [...matches].sort((a, b) => {
      // Priority 0: Standard Product (handled below, but used for fallback sorting if standard is missing)
      
      // Priority 1: Preferred Brand
      const isPrefA = isPreferredBrand(a.Brand, settings.preferredBrands) ? 1 : 0;
      const isPrefB = isPreferredBrand(b.Brand, settings.preferredBrands) ? 1 : 0;

      if (isPrefA !== isPrefB) {
        return isPrefB - isPrefA;
      }

      // Priority 2: Price
      const priceA = parseFloat(String(a["Retail Price AED"])) || 999999;
      const priceB = parseFloat(String(b["Retail Price AED"])) || 999999;
      return priceA - priceB;
    });

    if (sorted.length === 0) {
        return { 
          all: [], 
          best: { ID: '0', Name: 'No product found', SKU: 'N/A', Brand: 'N/A', Category: 'N/A', "Retail Price AED": 0, Description: `No ${specType} in CSV` } as CsvProduct,
          filterLog: `Query: SpecType == "${specType}". Result: 0 matches found.`
        };
    }

    let best = sorted[0];
    let filterLog = `Query: SpecType == "${specType}". Found ${sorted.length} compatible candidates.`;

    if (standardProduct) {
       best = standardProduct;
       filterLog += ` Selection: Using Project Standard (${standardProduct.Brand}).`;
    } else {
       const isBestPreferred = isPreferredBrand(best.Brand, settings.preferredBrands);
       if (isBestPreferred) {
          filterLog += ` Selection: Selected cheapest from preferred brands.`;
       } else {
          filterLog += ` Selection: Using cheapest overall.`;
       }
    }

    return { all: sorted, best, filterLog };
  };

  // Track diagnostics
  const diagnostics = {
    missingProducts: [] as string[]
  };

  const addRequirement = (
    sectionId: string, 
    label: string, 
    totalRequiredCapacity: number, 
    specType: string,
    defaultMinCapacity: number = 0,
    isKnxDevice: boolean = true
  ) => {
    const { all: options, best: selected, filterLog } = findProducts(specType);
    if (options.length === 0) { 
      diagnostics.missingProducts.push(`${label} (${specType})`);
      console.warn(`[Estimate] No products found for specType "${specType}" (${label})`);
      return; 
    }

    let capacity = getDeviceCapacity(selected);
    if (specType === 'knx_dali_gateway' && capacity >= 64) {
        const SAFE_DALI_LIMIT = Math.floor(rules.maxDaliPerChannel * (1 - SAFETY_MARGIN));
        const lines = Number(selected.DaliLines || 1);
        capacity = lines * SAFE_DALI_LIMIT; 
    }
    
    const effectiveCapacity = Math.max(1, capacity);
    const qty = Math.ceil(totalRequiredCapacity / effectiveCapacity);

    if (isKnxDevice) totalKnxDevices += qty;

    const item: InteractiveLineItem = {
      id: (runningId++).toString(),
      sectionId,
      requirementLabel: label,
      requiredCapacityTotal: totalRequiredCapacity,
      selectedProduct: selected,
      compatibleProducts: options,
      qty: qty,
      calculatedQty: qty,
      metadata: {
        formula: `Qty = ceil(${totalRequiredCapacity} / ${effectiveCapacity} cap)`,
        filtering: filterLog
      }
    };

    const section = sections.find(s => s.id === sectionId);
    if (section) {
      section.items.push(item);
    } else {
      sections.push({
        id: sectionId,
        title: getSectionTitle(sectionId),
        items: [item]
      });
    }
  };

  // Systems Mapping
  if (requirements.daliFixtures > 0) addRequirement('lighting', `DALI Control System`, requirements.daliFixtures, 'knx_dali_gateway', 0, true);
  if (requirements.relayCircuits > 0) addRequirement('lighting', `Lighting Relay Actuators`, requirements.relayCircuits, 'knx_relay_actuator', 4, true);
  if (requirements.dimmingCircuits > 0) addRequirement('lighting', `Lighting Dimmer Actuators`, requirements.dimmingCircuits, 'knx_phase_dimmer', 2, true);
  
  if (requirements.shutterMotors > 0) addRequirement('shading', `Window Shading Actuators`, requirements.shutterMotors, 'knx_blind_actuator', 2, true);
  
  if (requirements.hvacZones > 0) {
      if (requirements.fcuCount > 0) addRequirement('hvac', `Climate: FCU Controllers`, requirements.fcuCount, 'knx_fancoil_controller', 1, true);
      if (requirements.valveCount > 0) addRequirement('hvac', `Climate: Valve Actuators`, requirements.valveCount, 'knx_heating_valve_actuator', 4, true);
  }
  
  if (requirements.presenceSensors > 0) addRequirement('sensors', `Smart Presence Sensors`, requirements.presenceSensors, 'knx_presence_detector', 1, true);
  if (requirements.securityPoints > 0) addRequirement('sensors', `Security Binary Inputs`, requirements.securityPoints, 'knx_binary_input', 4, true);
  
  // Use explicit thermostatCount, fall back to hvacZones if undefined (legacy safety)
  const thermoCount = requirements.thermostatCount !== undefined ? requirements.thermostatCount : requirements.hvacZones;
  let keypadCount = requirements.userInterfaces;

  if (settings.combineThermostats) {
      keypadCount = Math.max(requirements.userInterfaces, thermoCount);
      addRequirement('ui', `Integrated Wall Keypads`, keypadCount, 'knx_wall_keypad', 1, true);
  } else {
      if (keypadCount > 0) addRequirement('ui', `Standard Wall Keypads`, keypadCount, 'knx_wall_keypad', 1, true);
      if (thermoCount > 0) addRequirement('ui', `Dedicated Thermostats`, thermoCount, 'knx_room_thermostat', 1, true); 
  }
  if (requirements.touchPanels > 0) addRequirement('ui', `Central Touch Control Panels`, requirements.touchPanels, 'touch_panel', 1, true); 
  
  if (requirements.audioZones > 0) {
      addRequirement('audio', `Multi-room Audio Amplifiers`, requirements.audioZones, 'audio_amp', 1, false);
      addRequirement('audio', `In-Ceiling Audio Speakers`, requirements.speakers, 'speaker_ceiling', 1, false);
  }
  
  if (requirements.wifiPoints > 0) addRequirement('network', `Wireless Access Points`, requirements.wifiPoints, 'network_access_point', 1, false); 
  if (requirements.dataPoints > 0) {
      addRequirement('network', `Ethernet Infrastructure Cabling`, requirements.dataPoints * 35, 'network_cable', 100, false);
  }
  
  if (requirements.sockets > 0) {
      addRequirement('electrical', `Decorative Electrical Sockets`, requirements.sockets, 'socket', 1, false);
  }
  
  if (requirements.switches > 0) {
      addRequirement('electrical', `Standard Wall Switches`, requirements.switches, 'switch', 1, false);
  }

  if (totalKnxDevices > 0) {
      const knxLines = Math.ceil(totalKnxDevices / SAFE_KNX_LIMIT);
      addRequirement('infra', `System Power Supplies`, knxLines * 640, 'knx_power_supply', 640, false);
      addRequirement('infra', `System IP Router / Interface`, 1, 'knx_ip_interface', 1, false);
      addRequirement('infra', `System KNX Bus Cabling`, totalKnxDevices * rules.cableLengthPerDevice, 'knx_bus_cable', 100, false);
  }

  // Log diagnostics if estimate is empty
  if (sections.length === 0) {
    console.warn('[Estimate] Empty estimate generated. Diagnostics:', {
      missingProducts: diagnostics.missingProducts,
      requirements
    });
  }

  // Ensure sections are returned in a logical order
  const order = ['lighting', 'shading', 'hvac', 'sensors', 'ui', 'audio', 'network', 'electrical', 'infra'];
  const sortedSections = sections.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return sortedSections.filter(section => isSectionInScope(section.id, settings.projectScope));
};

export const updateEstimatePreservingSelections = (
  newRequirements: SystemRequirements,
  productDatabase: CsvProduct[],
  settings: GlobalSettings,
  rules: CalculationRules,
  currentSections: InteractiveSection[] | null
): InteractiveSection[] => {
  const newSections = generateInteractiveEstimate(newRequirements, productDatabase, settings, rules);
  if (!currentSections) return newSections;
  
  // Preserve manual items from catalog picker
  const preservedSections = newSections.map(newSec => {
    const oldSec = currentSections.find(s => s.id === newSec.id);
    
    // Get manual items from old section that should be preserved
    const manualItems = oldSec?.items.filter(i => i.metadata?.isManual || i.metadata?.isFromCatalog) || [];
    
    const updatedItems = newSec.items.map(newItem => {
      const oldItem = oldSec?.items.find(i => i.requirementLabel === newItem.requirementLabel && !i.metadata?.isManual && !i.metadata?.isFromCatalog);
      
      if (oldItem) {
        const isCompatible = newItem.compatibleProducts.some(p => p.SKU === oldItem.selectedProduct.SKU);
        const wasQtyOverridden = oldItem.qty !== oldItem.calculatedQty;
        
        if (isCompatible && wasQtyOverridden) {
             return {
                ...newItem,
                qty: oldItem.qty,
                metadata: { ...newItem.metadata!, formula: `Qty Preserved (Manual Override)` }
             };
        }
      }
      return newItem;
    });

    // Add preserved manual/catalog items to the section
    return {
      ...newSec,
      items: [...updatedItems, ...manualItems]
    };
  });

  // Also preserve any sections that only had manual items
  currentSections.forEach(oldSec => {
    if (!isSectionInScope(oldSec.id, settings.projectScope)) {
      return;
    }
    if (!preservedSections.find(s => s.id === oldSec.id)) {
      const manualItems = oldSec.items.filter(i => i.metadata?.isManual || i.metadata?.isFromCatalog);
      if (manualItems.length > 0) {
        preservedSections.push({
          ...oldSec,
          items: manualItems
        });
      }
    }
  });

  return preservedSections;
};

const getSectionTitle = (id: string) => {
  switch(id) {
    case 'lighting': return 'Lighting Control System';
    case 'shading': return 'Automatic Shading System';
    case 'hvac': return 'Smart Climate Control';
    case 'audio': return 'Multi-room Audio System';
    case 'ui': return 'User Control Interfaces';
    case 'sensors': return 'Safety & Presence Sensors';
    case 'infra': return 'Automation Infrastructure';
    case 'network': return 'Networking & Wi-Fi';
    case 'electrical': return 'Electrical End-Fittings';
    default: return 'Additional Systems';
  }
}

export const recalculateTotals = (sections: InteractiveSection[], settings: GlobalSettings) => {
  let equipmentTotal = 0;
  sections.forEach(sec => {
    sec.items.forEach(item => {
      const price = parseFloat(String(item.selectedProduct["Retail Price AED"])) || 0;
      equipmentTotal += price * item.qty;
    });
  });
  
  const designFee = settings.includeDesignFee ? settings.designFeeAmount : 0;
  const serviceFee = equipmentTotal * (settings.serviceFeePercentage / 100);
  const subTotal = equipmentTotal + serviceFee + designFee;
  const taxTotal = subTotal * 0.05;
  return { equipmentTotal, serviceFee, designFee, subTotal, taxTotal, total: subTotal + taxTotal };
};

export const exportToPDFFormat = (sections: InteractiveSection[], settings: GlobalSettings): EstimateData => {
  const exportSections: EstimateSection[] = sections.map(sec => ({
    title: sec.title,
    items: sec.items.map(item => ({
      id: item.id,
      description: item.selectedProduct.Description,
      productName: item.selectedProduct.Name,
      sku: item.selectedProduct.SKU,
      qty: item.qty,
      rate: parseFloat(String(item.selectedProduct["Retail Price AED"])) || 0,
      discount: 0,
      tax: 5,
      imageUrl: item.selectedProduct.ImageLink || item.selectedProduct.imageUrl || item.selectedProduct.image
    }))
  }));
  
  const totals = recalculateTotals(sections, settings);
  
  return {
    estimateNumber: `EST-${Math.floor(Math.random() * 10000)}`,
    date: new Date().toLocaleDateString(),
    sections: exportSections,
    ...totals
  };
};

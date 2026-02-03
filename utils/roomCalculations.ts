
import { Room, SystemRequirements, GlobalSettings, CalculationRules, RoomDefinition } from "../types";

// --- ALGORITHMS ---

export const calculateLightingGroups = (area: number, factor: number): number => {
  if (area <= 5) return 1;
  return Math.ceil(area / factor);
};

export const calculateSensors = (area: number, coverage: number): number => {
  if (area <= 5) return 0; // Tiny rooms might not need sensors
  return Math.ceil(area / coverage);
};

export const calculateWifiAp = (area: number, coverage: number, minAps: number = 0, areaThreshold?: number): number => {
  // If area threshold is defined, use it: add 1 AP if room area exceeds threshold
  if (areaThreshold !== undefined && areaThreshold > 0) {
    const thresholdAps = area > areaThreshold ? 1 : 0;
    return Math.max(minAps, thresholdAps);
  }
  // Legacy coverage-based calculation
  if (minAps === 0 && area < 15) return 0;
  const calculated = Math.ceil(area / coverage);
  return Math.max(minAps, calculated);
};

export const calculateSockets = (area: number, density: number): number => {
  return Math.max(2, Math.ceil(area * density));
};

// --- AGGREGATION ---

export const aggregateSystemRequirements = (rooms: Room[]): SystemRequirements => {
  const reqs: SystemRequirements = {
    relayCircuits: 0,
    dimmingCircuits: 0,
    daliFixtures: 0,
    shutterMotors: 0,
    hvacZones: 0,
    fcuCount: 0,
    valveCount: 0,
    vrfCount: 0,
    thermostatCount: 0,
    audioZones: 0,
    speakers: 0,
    wallSpeakers: 0,
    standingSpeakers: 0,
    presenceSensors: 0,
    securityPoints: 0,
    videoStorage: 0,
    dataPoints: 0,
    wifiPoints: 0,
    userInterfaces: 0,
    touchPanels: 0,
    sockets: 0,
    switches: 0
  };

  rooms.forEach(room => {
    // Lighting
    if (room.functions.lighting.enabled) {
      if (room.functions.lighting.onOffLighting) {
          reqs.relayCircuits += room.functions.lighting.onOffRelays;
      }
      if (room.functions.lighting.dimming.enabled) {
          reqs.dimmingCircuits += room.functions.lighting.dimming.count;
      }
      if (room.functions.lighting.daliLighting) {
          reqs.daliFixtures += room.functions.lighting.daliBallasts;
      }
    }

    // Curtains & Blinds
    if (room.functions.curtains.enabled) {
      if (room.functions.curtains.curtainMotors?.enabled) {
        reqs.shutterMotors += room.functions.curtains.curtainMotors.quantity;
      }
      if (room.functions.curtains.blindMotors?.enabled) {
        reqs.shutterMotors += room.functions.curtains.blindMotors.quantity;
      }
    }

    // HVAC
    if (room.functions.climate.enabled) {
      // Logic for Independent Systems with Legacy Fallback
      let fcuQty = room.functions.climate.fcuSystem?.enabled ? room.functions.climate.fcuSystem.quantity : 0;
      let valveQty = room.functions.climate.underfloorSystem?.enabled ? room.functions.climate.underfloorSystem.quantity : 0;
      let vrfQty = room.functions.climate.vrfSystem?.enabled ? room.functions.climate.vrfSystem.quantity : 0;

      // Backward compatibility: If no new system objects exist, use the old 'type' and 'zones'
      if (!room.functions.climate.fcuSystem && !room.functions.climate.underfloorSystem && !room.functions.climate.vrfSystem) {
         if (room.functions.climate.type === 'fcu') fcuQty = room.functions.climate.zones;
         if (room.functions.climate.type === 'valve') valveQty = room.functions.climate.zones;
         if (room.functions.climate.type === 'vrf') vrfQty = room.functions.climate.zones;
      }

      reqs.fcuCount += fcuQty;
      reqs.valveCount += valveQty;
      reqs.vrfCount += vrfQty;
      
      const totalRoomZones = fcuQty + valveQty + vrfQty;
      reqs.hvacZones += totalRoomZones;

      // Hardware mapping: Fans, Purifiers, etc. usually use relay channels or specific actuators
      if (room.functions.climate.exhaustFan.enabled) reqs.relayCircuits += room.functions.climate.exhaustFan.quantity;
      if (room.functions.climate.freshAir.enabled) reqs.relayCircuits += room.functions.climate.freshAir.quantity;
      if (room.functions.climate.humidifier.enabled) reqs.relayCircuits += room.functions.climate.humidifier.quantity;
      if (room.functions.climate.dehumidifier.enabled) reqs.relayCircuits += room.functions.climate.dehumidifier.quantity;
      if (room.functions.climate.airPurifier.enabled) reqs.relayCircuits += room.functions.climate.airPurifier.quantity;
      if (room.functions.climate.ultrafiltration.enabled) reqs.relayCircuits += room.functions.climate.ultrafiltration.quantity;

      const thermostatCount = room.functions.climate.thermostats !== undefined ? room.functions.climate.thermostats : totalRoomZones;
      reqs.thermostatCount += thermostatCount;
    }

    // Audio
    if (room.functions.audioVideo.enabled) {
      reqs.audioZones += room.functions.audioVideo.multiroom.zones;
      reqs.speakers += room.functions.audioVideo.speakers || 0;
      reqs.wallSpeakers += room.functions.audioVideo.wallSpeakers || 0;
      reqs.standingSpeakers += room.functions.audioVideo.standingSpeakers || 0;
    }

    // Security & Sensors
    if (room.functions.security.enabled) {
      reqs.presenceSensors += room.functions.security.motionSensors.quantity;
      reqs.securityPoints += room.functions.security.doorWindowSensors.quantity;
      if (room.functions.security.videoStorage?.enabled) {
        reqs.videoStorage += room.functions.security.videoStorage.quantity;
      }
    }

    // Network
    if (room.functions.network.enabled) {
      reqs.dataPoints += room.functions.network.dataPoints;
      reqs.wifiPoints += room.functions.network.accessPoints.quantity;
    }

    // UI
    if (room.functions.panels.enabled) {
      reqs.userInterfaces += room.functions.panels.keypads.quantity;
      reqs.touchPanels += room.functions.panels.wallTouchPanels.quantity;
      reqs.touchPanels += room.functions.panels.inWallTablets.quantity;
    }

    // Electrical
    if (room.functions.electrical.enabled) {
      reqs.sockets += room.functions.electrical.sockets;
      reqs.switches += room.functions.electrical.switches || 0;
    }
  });

  return reqs;
};

// --- DEFAULT ROOM FACTORY ---

export const applyRoomTypeDefaults = (room: Room, settings: GlobalSettings, type: string, roomDefinitions: Record<string, RoomDefinition>): Room => {
  const def = roomDefinitions[type] || Object.values(roomDefinitions)[0]; // Fallback
  const newRoom = { ...room, type: type };
  
  const hasFunc = (k: string) => def.default_functions.includes(k) || def.default_functions.includes("All functions");
  
  newRoom.functions.lighting.enabled = hasFunc("Lighting") || hasFunc("Lighting only");
  newRoom.functions.climate.enabled = def.climate_zone === true || def.climate_zone === 'conditional';
  newRoom.functions.curtains.enabled = hasFunc("Curtains");
  newRoom.functions.audioVideo.enabled = hasFunc("AV") || hasFunc("Audio");
  newRoom.functions.network.enabled = hasFunc("Network") || def.wifi.access_points > 0;
  newRoom.functions.security.enabled = hasFunc("Security");
  newRoom.functions.electrical.enabled = hasFunc("Electrical");
  
  const useDali = settings.useDaliGlobally;
  newRoom.functions.lighting.onOffLighting = !useDali;
  newRoom.functions.lighting.daliLighting = useDali;
  newRoom.functions.lighting.dimming.enabled = false;

  newRoom.functions.lighting.onOffRelays = newRoom.functions.lighting.onOffLighting ? 2 : 0;
  newRoom.functions.lighting.daliBallasts = newRoom.functions.lighting.daliLighting ? 4 : 0;

  newRoom.functions.lighting.scenes = true;
  newRoom.functions.lighting.presenceLighting = false;
  newRoom.functions.climate.touchPanelControl = true;
  newRoom.functions.curtains.groupControl = true;
  newRoom.functions.panels.smartphoneControl = true;
  newRoom.functions.electrical.unifiedDesign = true;

  // Set default HVAC system based on global setting
  const defaultSystem = settings.defaultHvacType;
  newRoom.functions.climate.fcuSystem = { enabled: defaultSystem === 'fcu', quantity: 1 };
  newRoom.functions.climate.underfloorSystem = { enabled: defaultSystem === 'valve', quantity: 1 };
  newRoom.functions.climate.vrfSystem = { enabled: defaultSystem === 'vrf', quantity: 1 };

  return newRoom;
};

export const createNewRoom = (id: string, name: string = "New Room", settings?: GlobalSettings, rules?: CalculationRules, roomDefinitions?: Record<string, RoomDefinition>): Room => {
  const useDali = settings?.useDaliGlobally || false;
  
  const room: Room = {
    id,
    name,
    floor: "Ground",
    area: 20,
    type: roomDefinitions ? Object.keys(roomDefinitions)[0] : "Bedroom",
    functions: {
      lighting: { 
          enabled: true, 
          onOffLighting: !useDali,
          onOffRelays: !useDali ? 2 : 0,
          daliLighting: useDali,
          daliBallasts: useDali ? 4 : 0,
          dimming: { enabled: false, count: 1 },
          scenes: true,
          presenceLighting: false
      },
      climate: { 
          enabled: true, 
          zones: 1, // Legacy/Fallback
          type: settings?.defaultHvacType || 'fcu', // Legacy/Fallback
          
          // Independent Systems (Default to FCU)
          fcuSystem: { enabled: true, quantity: 1 },
          underfloorSystem: { enabled: false, quantity: 1 },
          vrfSystem: { enabled: false, quantity: 1 },

          exhaustFan: { enabled: false, quantity: 1 },
          freshAir: { enabled: false, quantity: 1 },
          fancoilController: { enabled: false, quantity: 1 },
          fcuUnit: { enabled: false, quantity: 1 },
          dehumidifier: { enabled: false, quantity: 1 },
          humidifier: { enabled: false, quantity: 1 },
          airPurifier: { enabled: false, quantity: 1 },
          ultrafiltration: { enabled: false, quantity: 1 },
          touchPanelControl: true,
          thermostats: 1
      },
      curtains: { 
          enabled: false, 
          curtainMotors: { enabled: false, quantity: 1 },
          blindMotors: { enabled: false, quantity: 1 },
          groupControl: true, 
          conditionalAutomation: false 
      },
      audioVideo: { 
          enabled: false, 
          multiroom: { enabled: false, zones: 1 },
          homeCinema: { enabled: false, quantity: 1 },
          speakers: 0, wallSpeakers: 0, standingSpeakers: 0 
      },
      security: { 
          enabled: false, 
          cameras: { enabled: false, quantity: 1 },
          motionSensors: { enabled: true, quantity: 1 },
          doorWindowSensors: { enabled: false, quantity: 1 },
          doorLock: { enabled: false, quantity: 1 },
          intercom: { enabled: false, quantity: 1 },
          accessController: { enabled: false, quantity: 1 },
          videoDoorbell: { enabled: false, quantity: 1 },
          videoStorage: { enabled: false, quantity: 1 }
      },
      network: { 
          enabled: false, 
          accessPoints: { enabled: false, quantity: 1 },
          switches: { enabled: false, quantity: 1 },
          routers: { enabled: false, quantity: 1 },
          dataPoints: 1
      },
      panels: { 
          enabled: true, 
          keypads: { enabled: true, quantity: 1 },
          thermostats: { enabled: true, quantity: 1 },
          wallTouchPanels: { enabled: false, quantity: 1 },
          inWallTablets: { enabled: false, quantity: 1 },
          smartphoneControl: true,
          homekitIntegration: false
      },
      specialFunction: {
          enabled: false,
          irrigation: { enabled: false, zones: 1 },
          poolControl: { enabled: false, quantity: 1 },
          sauna: { enabled: false, quantity: 1 },
          other: { enabled: false, quantity: 1 }
      },
      electrical: { enabled: true, sockets: 4, recommendedSockets: 4, switches: 0, unifiedDesign: true }
    }
  };

  if (settings && roomDefinitions) {
    return applyRoomTypeDefaults(room, settings, room.type, roomDefinitions);
  }
  return room;
};

const applyRecommendedQuantity = (current: number, previousRecommended: number | undefined, recommended: number) => {
  if (previousRecommended === undefined || current === previousRecommended) {
    return { quantity: recommended, recommended };
  }
  return { quantity: current, recommended };
};

export const recalculateRoomValues = (room: Room, settings: GlobalSettings, rules: CalculationRules, roomDefinitions: Record<string, RoomDefinition>): Room => {
  const newRoom = { ...room };
  const def = roomDefinitions[room.type] || Object.values(roomDefinitions)[0];

  if (room.functions.security.enabled) {
      const recommendedSensors = calculateSensors(room.area, rules.sensorCoverageArea);
      const updatedSensors = applyRecommendedQuantity(
        newRoom.functions.security.motionSensors.quantity,
        newRoom.functions.security.motionSensors.recommended,
        recommendedSensors
      );
      newRoom.functions.security.motionSensors = {
        ...newRoom.functions.security.motionSensors,
        ...updatedSensors
      };
  }

  if (room.functions.network.enabled) {
    const recommendedAps = calculateWifiAp(
      room.area, 
      rules.wifiCoverageArea, 
      def.wifi.access_points,
      def.wifi.area_threshold
    );
    const updatedAps = applyRecommendedQuantity(
      newRoom.functions.network.accessPoints.quantity,
      newRoom.functions.network.accessPoints.recommended,
      recommendedAps
    );
    newRoom.functions.network.accessPoints = {
      ...newRoom.functions.network.accessPoints,
      ...updatedAps
    };
  }

  if (room.functions.electrical.enabled) {
    const recommendedSockets = calculateSockets(room.area, def.socket_density || rules.socketDensity || 0.2);
    const shouldUpdateSockets = newRoom.functions.electrical.recommendedSockets === undefined 
      || newRoom.functions.electrical.sockets === newRoom.functions.electrical.recommendedSockets;
    newRoom.functions.electrical.sockets = shouldUpdateSockets ? recommendedSockets : newRoom.functions.electrical.sockets;
    newRoom.functions.electrical.recommendedSockets = recommendedSockets;
  }
  
  if (newRoom.functions.climate && newRoom.functions.climate.thermostats === undefined) {
      // Calculate active zones to set default thermostat count
      const fcu = newRoom.functions.climate.fcuSystem?.enabled ? newRoom.functions.climate.fcuSystem.quantity : 0;
      const uf = newRoom.functions.climate.underfloorSystem?.enabled ? newRoom.functions.climate.underfloorSystem.quantity : 0;
      const vrf = newRoom.functions.climate.vrfSystem?.enabled ? newRoom.functions.climate.vrfSystem.quantity : 0;
      // Fallback
      const legacyZones = newRoom.functions.climate.zones || 1;
      
      const totalZones = (newRoom.functions.climate.fcuSystem || newRoom.functions.climate.underfloorSystem) ? (fcu + uf + vrf) : legacyZones;
      newRoom.functions.climate.thermostats = totalZones;
  }

  return newRoom;
};

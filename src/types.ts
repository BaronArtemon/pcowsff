
// Centralized types for the smart home estimation engine and UI components

export interface ProductTechnical {
  capacity?: {
    channels?: number;
    outputs?: number;
    dali_max_addresses_total?: number;
    bus_current_mA?: number;
    dali_channels?: number;
    ports?: any;
    zones_max?: number;
    [key: string]: any;
  };
  pricing?: {
    unit_price_aed: number;
    source: string;
    evidence?: any;
  };
  meta?: {
    brand: string;
    classification: string;
    section: string;
  };
  type?: {
    component_type: string;
    id: string;
  };
  mechanical?: {
    finish?: string;
    mounting?: string;
    cable_type?: string;
  };
  [key: string]: any;
}

export interface CsvProduct {
  ID: string;
  Name: string;
  SKU: string;
  Brand: string;
  Category: string;
  "Retail Price AED": string | number;
  Description: string;
  SpecType?: string;
  Protocol?: string;
  Channels?: string | number;
  Current_mA?: string | number;
  DaliMaxAddresses?: string | number;
  DaliLines?: string | number;
  KnxPsuBusOutput_mA?: string | number;
  Mount?: string;
  
  // Legacy compatibility fields
  ItemKey?: string;
  "Line item"?: string;
  UnitPriceAED?: number | string;
  TechnicalJSON?: string;
  ImageFiles?: string;
  ImageLink?: string;
  imageUrl?: string;
  image?: string;
  [key: string]: any;
}

export interface SystemRequirements {
  relayCircuits: number;
  dimmingCircuits: number;
  daliFixtures: number;
  shutterMotors: number;
  hvacZones: number;
  fcuCount: number;
  valveCount: number;
  thermostatCount: number;
  audioZones: number;
  speakers: number;
  wallSpeakers: number;
  standingSpeakers: number;
  presenceSensors: number;
  securityPoints: number;
  videoStorage: number;
  dataPoints: number;
  wifiPoints: number;
  userInterfaces: number;
  touchPanels: number;
  sockets: number;
  switches: number;
}

export interface AiAnalyzedRequirements {
  lightingCircuits: number;
  dimmableCircuits: number;
  shutterMotors: number;
  hvacZones: number;
  audioZones: number;
  dataPoints: number;
  userInterfaces: number;
  touchPanels: number;
}

export interface RoomFunctions {
  lighting: { 
    enabled: boolean; 
    onOffLighting: boolean;
    onOffRelays: number; 
    daliLighting: boolean;
    daliBallasts: number;
    dimming: { enabled: boolean; count: number };
    scenes: boolean;
    scenesCount?: number;
    presenceLighting: boolean;
    presenceLightingCount?: number;
  };
  climate: { 
    enabled: boolean; 
    zones: number; // Legacy - derived from sum of active systems
    type: 'fcu' | 'valve' | 'vrf'; // Legacy - for backward compatibility
    
    // Independent HVAC systems with separate counts
    fcuSystem: { enabled: boolean; quantity: number };
    underfloorSystem: { enabled: boolean; quantity: number };
    vrfSystem: { enabled: boolean; quantity: number };
    
    // Additional climate components
    exhaustFan: { enabled: boolean; quantity: number };
    freshAir: { enabled: boolean; quantity: number };
    fancoilController: { enabled: boolean; quantity: number };
    fcuUnit: { enabled: boolean; quantity: number };
    dehumidifier: { enabled: boolean; quantity: number };
    humidifier: { enabled: boolean; quantity: number };
    airPurifier: { enabled: boolean; quantity: number };
    ultrafiltration: { enabled: boolean; quantity: number };
    thermostats?: number;
    touchPanelControl: boolean;
    touchPanelControlCount?: number;
  };
  curtains: { 
    enabled: boolean; 
    curtainMotors: { enabled: boolean; quantity: number };
    blindMotors: { enabled: boolean; quantity: number };
    groupControl: boolean;
    groupControlCount?: number;
    conditionalAutomation: boolean;
    conditionalAutomationCount?: number;
  };
  audioVideo: { 
    enabled: boolean; 
    multiroom: { enabled: boolean; zones: number };
    homeCinema: { enabled: boolean; quantity: number };
    speakers: number;
    wallSpeakers: number;
    standingSpeakers: number;
  };
  security: { 
    enabled: boolean; 
    cameras: { enabled: boolean; quantity: number };
    motionSensors: { enabled: boolean; quantity: number; recommended?: number };
    doorWindowSensors: { enabled: boolean; quantity: number };
    doorLock: { enabled: boolean; quantity: number };
    intercom: { enabled: boolean; quantity: number };
    accessController: { enabled: boolean; quantity: number };
    videoDoorbell: { enabled: boolean; quantity: number };
    videoStorage: { enabled: boolean; quantity: number };
  };
  panels: { 
    enabled: boolean; 
    keypads: { enabled: boolean; quantity: number };
    thermostats: { enabled: boolean; quantity: number };
    wallTouchPanels: { enabled: boolean; quantity: number };
    inWallTablets: { enabled: boolean; quantity: number };
    smartphoneControl: boolean;
    smartphoneControlCount?: number;
    homekitIntegration: boolean;
    homekitIntegrationCount?: number;
  };
  network: { 
    enabled: boolean; 
    accessPoints: { enabled: boolean; quantity: number; recommended?: number };
    switches: { enabled: boolean; quantity: number };
    routers: { enabled: boolean; quantity: number };
    dataPoints: number;
  };
  specialFunction: {
    enabled: boolean;
    irrigation: { enabled: boolean; zones: number };
    poolControl: { enabled: boolean; quantity: number };
    sauna: { enabled: boolean; quantity: number };
    other: { enabled: boolean; quantity: number };
  };
  electrical: {
    enabled: boolean;
    sockets: number;
    recommendedSockets?: number;
    switches: number;
    unifiedDesign: boolean;
    unifiedDesignCount?: number;
  };
}

export interface RoomDefinition {
  default_functions: string[];
  dali_density: number;
  wifi: { access_points: number };
  climate_zone: boolean | 'conditional';
  socket_density: number;
}

export interface Floor {
  id: string;
  name: string;
  order: number;
}

export interface Room {
  id: string;
  name: string;
  floor: string; // Floor id reference
  area: number;
  type: string;
  
  // DALI Calculation Fields
  daliType?: string;
  daliDensity?: number;
  daliAddresses?: number;
  
  // Wi-Fi Calculation Fields
  wifiType?: string;
  wifiDensity?: number;
  wifiAccessPoints?: number;
  
  // Climate Calculation Fields
  climateZone?: number; // 1 = needs thermostat
  climateType?: string;

  functions: RoomFunctions;
  selectedProducts?: Record<string, string>;
}

export interface ProjectScope {
  lightingControl: boolean;
  lightingFixtures: boolean;
  climate: boolean;
  shading: boolean;
  audio: boolean;
  network: boolean;
  security: boolean;
  ui: boolean;
  sockets: boolean;
  infrastructure: boolean;
}

export interface GlobalSettings {
  useDaliGlobally: boolean;
  combineThermostats: boolean;
  defaultHvacType: 'fcu' | 'valve' | 'vrf';
  pantryIsTechnical: boolean;
  preferredBrands: string[];
  standardProducts: Record<string, string>;
  serviceFeePercentage: number;
  includeDesignFee: boolean;
  designFeeAmount: number;
  projectScope: ProjectScope;
  clientName: string;
  projectLocation: string;
  officeAddress: string;
}

export interface CalculationRules {
  safetyMargin: number;
  maxKnxPerLine: number;
  maxDaliPerChannel: number;
  lightGroupAreaFactor: number;
  sensorCoverageArea: number;
  wifiCoverageArea: number;
  cableLengthPerDevice: number;
  socketDensity: number;
}

export interface EstimateLineItem {
  id: string;
  description: string;
  productName: string;
  sku: string;
  qty: number;
  rate: number;
  discount: number;
  tax: number;
  imageUrl?: string;
}

export interface EstimateSection {
  title: string;
  items: EstimateLineItem[];
}

export interface EstimateData {
  estimateNumber: string;
  date: string;
  sections: EstimateSection[];
  equipmentTotal: number;
  serviceFee: number;
  designFee: number;
  subTotal: number;
  taxTotal: number;
  total: number;
}

export interface InteractiveLineItem {
  id: string;
  sectionId: string;
  requirementLabel: string;
  requiredCapacityTotal: number;
  selectedProduct: CsvProduct;
  compatibleProducts: CsvProduct[];
  qty: number;
  calculatedQty: number;
  metadata?: {
    formula: string;
    filtering: string;
    isManual?: boolean;
    isFromCatalog?: boolean;
  };
}

export interface InteractiveSection {
  id: string;
  title: string;
  items: InteractiveLineItem[];
}

export interface PropertyPreset {
  id: string;
  name: string;
  rooms: { roomType: string; count: number }[];
}

export interface ProjectFile {
  version: string;
  timestamp: string;
  rooms: Room[];
  floors: Floor[];
  globalSettings: GlobalSettings;
  rules: CalculationRules;
  roomDefinitions: Record<string, RoomDefinition>;
  propertyPresets: PropertyPreset[];
  csvData: CsvProduct[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

// --- CATALOG TYPES ---

export interface RoomToggles {
  lighting: boolean;
  dali: boolean;
  dali_only: boolean;
  dimming: boolean;
  shutters: boolean;
  climate: boolean;
  sensors: boolean;
  keypads: boolean;
  wifi: boolean;
}

export interface SpecTypeDefinition {
  specType: string;
  requiredProtocols: string[];
  capacityUnit: string;
  autoCount: boolean;
}

export interface CatalogProduct {
  sku: string;
  name: string;
  brand?: string;
  category?: string;
  retailPriceAED?: number | null;
  specType?: string;
  protocol?: string;
  mount?: string;
  channels?: number;
  channelsOutput?: number;
  channelsInput?: number;
  daliLines?: number;
  daliMaxAddresses?: number;
  busCurrent_mA?: number;
  knxPsuBusOutput_mA?: number;
  maxCurrent_A?: number;
  specJson?: any;
}

export type CatalogProductSchema = any;

export interface RoomRequirements {
  lightingGroups: number;
  daliFixtures: number;
  dimmingChannels: number;
  shutterMotors: number;
  sensors: number;
  keypads: number;
  wifiAPs: number;
  hvacZones: number;
}

export interface RoomInput {
  name: string;
  type: string;
  area_m2: number;
  toggles: RoomToggles;
  overrides?: Partial<RoomRequirements>;
}

export interface CoreSystemRequirements {
  totalLightingGroups: number;
  totalDaliFixtures: number;
  totalDimmingChannels: number;
  totalShutterMotors: number;
  totalSensors: number;
  totalKeypads: number;
  totalWifiAPs: number;
  totalHvacZones: number;
}

export interface InfrastructurePlan {
  daliLines: number;
  knxLines: number;
  requiredPsuCurrent_mA: number;
  couplers: number;
  ipRouters: number;
  cableMeters: number;
}

export interface BOMLineItem {
  id: string;
  subsystem: string;
  requirementLabel: string;
  requiredQty: number;
  selectedProduct?: CatalogProduct;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  formula: string;
  selectionReason: string;
  warnings: string[];
}

export interface Warning {
  id: string;
  severity: 'blocking' | 'warning' | 'info';
  scope: string;
  message: string;
}

export interface ProjectPreferences {
  globalBrand?: string;
  brandOverrides: Record<string, string>;
}

// --- CONFIGURABLE CATEGORY DEFINITIONS ---

export interface FunctionItemDef {
  key: string;
  label: string;
  iconName: string; // Icon name as string for persistence (e.g., 'Power', 'Sun', 'Thermometer')
  showQuantity: boolean;
  defaultQuantity: number;
  fieldPath: string; // Path to the field in RoomFunctions (e.g., 'lighting.onOffLighting' or 'lighting.onOffRelays')
  quantityPath?: string; // Optional separate path for quantity field
  isBoolean?: boolean; // If true, the field is a boolean toggle, not an object with enabled/quantity
}

export interface CategoryDefinition {
  key: string;
  title: string;
  iconName: string; // Icon name as string for persistence
  accentColor: string; // Tailwind color name (e.g., 'amber', 'blue', 'indigo')
  enabledKey: keyof RoomFunctions;
  scopeKey: keyof ProjectScope; // Which project scope setting controls this category
  items: FunctionItemDef[];
}

// Scope-to-Category Mapping - which project scope toggle controls which category
export const SCOPE_TO_CATEGORY: Record<string, keyof ProjectScope> = {
  lighting: 'lightingControl',
  climate: 'climate',
  curtains: 'shading',
  audioVideo: 'audio',
  panels: 'ui',
  security: 'security',
  network: 'network',
  electrical: 'sockets',
  specialFunction: 'infrastructure'
};

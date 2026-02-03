
import { RoomToggles, SpecTypeDefinition, CsvProduct, PropertyPreset, CategoryDefinition } from './types';
import projectPropertyPresets from './data/propertyPresets.json';

export const SYSTEM_RULES = {
  dali: {
    maxAddressesPerLine: 64,
    safetyMargin: 0.2, // 20%
  },
  knx: {
    maxDevicesPerLine: 64,
    defaultBusCurrent_mA: 10,
    psuHeadroom: 0.2, // 20%
  },
  cabling: {
    metersPerDevice: 8,
  }
};

export const ROOM_PROFILES: Record<string, {
  lightGroupAreaFactor: number;
  minLightingGroups: number;
  daliFixtureDensity: number;
  minDaliFixtures: number;
  dimmingShare: number;
  minDimmingChannels: number;
  shutterMotorDensity: number;
  minShutterMotors: number;
  sensorCoverageArea: number;
  minSensors: number;
  keypadCoverageArea: number;
  minKeypads: number;
  wifiCoverageArea: number;
  minAPs: number;
  hvacZoneAreaFactor: number;
  minHvacZones: number;
  defaults: RoomToggles;
}> = {
  "Living": {
    lightGroupAreaFactor: 12, minLightingGroups: 2,
    daliFixtureDensity: 0.18, minDaliFixtures: 0,
    dimmingShare: 0.6, minDimmingChannels: 0,
    shutterMotorDensity: 0.05, minShutterMotors: 0,
    sensorCoverageArea: 25, minSensors: 1,
    keypadCoverageArea: 30, minKeypads: 1,
    wifiCoverageArea: 45, minAPs: 0,
    hvacZoneAreaFactor: 25, minHvacZones: 1,
    defaults: { lighting: true, dali: false, dali_only: false, dimming: true, shutters: true, climate: true, sensors: true, keypads: true, wifi: true }
  },
  "Bedroom": {
    lightGroupAreaFactor: 14, minLightingGroups: 1,
    daliFixtureDensity: 0.14, minDaliFixtures: 0,
    dimmingShare: 0.5, minDimmingChannels: 0,
    shutterMotorDensity: 0.06, minShutterMotors: 1,
    sensorCoverageArea: 25, minSensors: 1,
    keypadCoverageArea: 35, minKeypads: 1,
    wifiCoverageArea: 55, minAPs: 0,
    hvacZoneAreaFactor: 25, minHvacZones: 1,
    defaults: { lighting: true, dali: false, dali_only: false, dimming: true, shutters: true, climate: true, sensors: true, keypads: true, wifi: false }
  },
  "Kitchen": {
    lightGroupAreaFactor: 10, minLightingGroups: 2,
    daliFixtureDensity: 0.22, minDaliFixtures: 0,
    dimmingShare: 0.5, minDimmingChannels: 0,
    shutterMotorDensity: 0, minShutterMotors: 0,
    sensorCoverageArea: 20, minSensors: 1,
    keypadCoverageArea: 30, minKeypads: 1,
    wifiCoverageArea: 50, minAPs: 0,
    hvacZoneAreaFactor: 25, minHvacZones: 1,
    defaults: { lighting: true, dali: false, dali_only: false, dimming: false, shutters: false, climate: true, sensors: true, keypads: true, wifi: true }
  },
  "Bathroom": {
    lightGroupAreaFactor: 8, minLightingGroups: 1,
    daliFixtureDensity: 0.18, minDaliFixtures: 0,
    dimmingShare: 0, minDimmingChannels: 0,
    shutterMotorDensity: 0, minShutterMotors: 0,
    sensorCoverageArea: 15, minSensors: 1,
    keypadCoverageArea: 0, minKeypads: 0,
    wifiCoverageArea: 0, minAPs: 0,
    hvacZoneAreaFactor: 20, minHvacZones: 1,
    defaults: { lighting: true, dali: false, dali_only: false, dimming: false, shutters: false, climate: false, sensors: true, keypads: false, wifi: false }
  },
  "Corridor": {
    lightGroupAreaFactor: 18, minLightingGroups: 1,
    daliFixtureDensity: 0.08, minDaliFixtures: 0,
    dimmingShare: 0, minDimmingChannels: 0,
    shutterMotorDensity: 0, minShutterMotors: 0,
    sensorCoverageArea: 25, minSensors: 1,
    keypadCoverageArea: 0, minKeypads: 0,
    wifiCoverageArea: 0, minAPs: 0,
    hvacZoneAreaFactor: 0, minHvacZones: 0,
    defaults: { lighting: true, dali: false, dali_only: false, dimming: false, shutters: false, climate: false, sensors: true, keypads: false, wifi: false }
  },
  "Office": {
    lightGroupAreaFactor: 12, minLightingGroups: 2,
    daliFixtureDensity: 0.2, minDaliFixtures: 0,
    dimmingShare: 0.3, minDimmingChannels: 0,
    shutterMotorDensity: 0.05, minShutterMotors: 1,
    sensorCoverageArea: 25, minSensors: 1,
    keypadCoverageArea: 20, minKeypads: 1,
    wifiCoverageArea: 40, minAPs: 1,
    hvacZoneAreaFactor: 20, minHvacZones: 1,
    defaults: { lighting: true, dali: false, dali_only: false, dimming: true, shutters: true, climate: true, sensors: true, keypads: true, wifi: true }
  }
};

export const SPEC_TYPES: SpecTypeDefinition[] = [
  { specType: 'knx_relay_actuator', requiredProtocols: ['KNX'], capacityUnit: 'channels', autoCount: true },
  { specType: 'knx_blind_actuator', requiredProtocols: ['KNX'], capacityUnit: 'motors', autoCount: true },
  { specType: 'knx_phase_dimmer', requiredProtocols: ['KNX'], capacityUnit: 'channels', autoCount: true },
  { specType: 'knx_0_10v_dimmer', requiredProtocols: ['KNX'], capacityUnit: 'channels', autoCount: true },
  { specType: 'knx_dali_gateway', requiredProtocols: ['KNX', 'DALI'], capacityUnit: 'lines', autoCount: true },
  { specType: 'knx_power_supply', requiredProtocols: ['KNX'], capacityUnit: 'mA', autoCount: true },
  { specType: 'knx_line_coupler', requiredProtocols: ['KNX'], capacityUnit: 'n/a', autoCount: true },
  { specType: 'knx_ip_router', requiredProtocols: ['KNX'], capacityUnit: 'n/a', autoCount: true },
  { specType: 'knx_wall_keypad', requiredProtocols: ['KNX'], capacityUnit: 'unit', autoCount: true },
  { specType: 'knx_touch_panel', requiredProtocols: ['KNX'], capacityUnit: 'unit', autoCount: true },
  { specType: 'knx_presence_detector', requiredProtocols: ['KNX'], capacityUnit: 'unit', autoCount: true },
  { specType: 'knx_binary_input', requiredProtocols: ['KNX'], capacityUnit: 'channels', autoCount: true },
  { specType: 'knx_room_thermostat', requiredProtocols: ['KNX'], capacityUnit: 'unit', autoCount: true },
  { specType: 'knx_fancoil_controller', requiredProtocols: ['KNX'], capacityUnit: 'zones', autoCount: true },
  { specType: 'knx_valve_actuator', requiredProtocols: ['KNX'], capacityUnit: 'channels', autoCount: true },
  { specType: 'network_access_point', requiredProtocols: [], capacityUnit: 'unit', autoCount: true },
];

export const DEFAULT_CATALOG_URL = '/products_functional_tags_v1.csv';

// Legacy constants restored
export const DEFAULT_CSV_DATA: CsvProduct[] = [
  {ID: "1", Name: "KNX multifunction actuator with KNX Secure - 4 outputs 16 A (FOR FCU)", SKU: "knx-multifunction-actuator-with-knx-secure-4-outputs-16-a-for-fcu-1", Brand: "Sonos", Category: "System equipment", "Retail Price AED": 1260, Description: "", SpecType: "multifunction_actuator_4"},
  {ID: "2", Name: "KNX multifunction actuator with KNX Secure - 12 outputs 16 A", SKU: "knx-multifunction-actuator-with-knx-secure-12-outputs-16-a-2", Brand: "Sonos", Category: "System equipment", "Retail Price AED": 2158, Description: "", SpecType: "multifunction_actuator_12"},
  {ID: "3", Name: "KNX multifunction actuator with KNX Secure - 8 outputs 16 A", SKU: "knx-multifunction-actuator-with-knx-secure-8-outputs-16-a-3", Brand: "Sonos", Category: "System equipment", "Retail Price AED": 1444, Description: "", SpecType: "multifunction_actuator_8"},
  {ID: "4", Name: "DIN rail universal dimming actuator (RLC, LED, CFL)", SKU: "din-rail-universal-dimming-actuator-rlc-led-cfl-4", Brand: "tba", Category: "System equipment", "Retail Price AED": 992, Description: "", SpecType: "dimming_actuator"},
  {ID: "5", Name: "Apple TV 4K + Ethernet", SKU: "apple-tv-4k-ethernet-5", Brand: "Apple", Category: "System equipment", "Retail Price AED": 619, Description: "", SpecType: "apple_tv"},
  {ID: "6", Name: "1Home Server KNX ProKNX to Matter", SKU: "1home-server-knx-proknx-to-matter-6", Brand: "1Home", Category: "System equipment", "Retail Price AED": 4999, Description: "", SpecType: "1home_server"},
  {ID: "7", Name: "IP secure interface", SKU: "ip-secure-interface-7", Brand: "GIRA", Category: "System equipment", "Retail Price AED": 2485, Description: "", SpecType: "knx_ip_interface"},
  {ID: "8", Name: "KNX bus power supply 1280 mA", SKU: "knx-bus-power-supply-1280-ma-8", Brand: "Ekinex", Category: "System equipment", "Retail Price AED": 2970, Description: "", SpecType: "knx_power_supply"},
  {ID: "9", Name: "KNX Line Coupler", SKU: "knx-line-coupler-9", Brand: "Ekinex", Category: "System equipment", "Retail Price AED": 1602, Description: "", SpecType: "knx_line_coupler"},
  {ID: "10", Name: "KNX Universal power supply 640 mA with additional output", SKU: "knx-universal-power-supply-640-ma-with-additional-output-10", Brand: "GIRA", Category: "System equipment", "Retail Price AED": 1344, Description: "", SpecType: "knx_power_supply"},
  {ID: "11", Name: "Universal actuator", SKU: "universal-actuator-11", Brand: "tba", Category: "System equipment", "Retail Price AED": 1290, Description: "", SpecType: "universal_actuator"},
  {ID: "12", Name: "EK-PWS-UK", SKU: "ek-pws-uk-12", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 804, Description: "", SpecType: "power_socket"},
  {ID: "13", Name: "EK-PWS-UK-USB: Socket point - UK USB", SKU: "ek-pws-uk-usb-socket-point-uk-usb-13", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 964, Description: "", SpecType: "power_socket"},
  {ID: "14", Name: "EK-PWS-UK-USB: Socket point - UK USB / Keystone module 2 places", SKU: "ek-pws-uk-usb-socket-point-uk-usb-keystone-module-2-places-14", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 1974, Description: "", SpecType: "power_socket"},
  {ID: "15", Name: "Ekinex Double UK Power Socket Set (Fenix NTM Grey)", SKU: "ekinex-double-uk-power-socket-set-fenix-ntm-grey-15", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 1064, Description: "", SpecType: "power_socket"},
  {ID: "16", Name: "Ekinex UK Power Socket Set (Fenix NTM Grey)", SKU: "ekinex-uk-power-socket-set-fenix-ntm-grey-16", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 1064, Description: "", SpecType: "power_socket"},
  {ID: "17", Name: "Socket point - UK", SKU: "socket-point-uk-17", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 804, Description: "", SpecType: "power_socket"},
  {ID: "18", Name: "Socket point - UK 1 gang", SKU: "socket-point-uk-1-gang-18", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 787, Description: "", SpecType: "power_socket"},
  {ID: "19", Name: "Socket point - UK 2 gang", SKU: "socket-point-uk-2-gang-19", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 1868, Description: "", SpecType: "power_socket"},
  {ID: "20", Name: "Socket point - UK 3 gang", SKU: "socket-point-uk-3-gang-20", Brand: "Ekinex", Category: "Standard electrical hardware (sockets)", "Retail Price AED": 1868, Description: "", SpecType: "power_socket"},
  {ID: "21", Name: "Western Digital Purple 6TB 3.5'' Surveillance Hard Drive, SATA 6 Gb/s, 64MB Cache Size, 5400 Rpm, CMR Recording Technology, Built to Handle Up to 64 Cameras Per Drive | WD60PURZ", SKU: "western-digital-purple-6tb-3-5-surveillance-hard-drive-sata-6-gb-s-64mb-cache-size-5400-rpm-cmr-recording-technology-built-to-handle-up-to-64-cameras-per-drive-wd60purz-21", Brand: "Western Digital", Category: "Security & Access", "Retail Price AED": 609, Description: "", SpecType: "storage_hdd"},
  {ID: "22", Name: "Aqara Hub M3", SKU: "aqara-hub-m3-22", Brand: "Aqara", Category: "Security & Access", "Retail Price AED": 739, Description: "", SpecType: "Security_hub"},
  {ID: "23", Name: "Aqara Smart Door Lock D100", SKU: "aqara-smart-door-lock-d100-23", Brand: "Aqara", Category: "Security & Access", "Retail Price AED": 2499, Description: "", SpecType: "smart_lock"},
  {ID: "24", Name: "G5 PTZ Corner Mount", SKU: "g5-ptz-corner-mount-24", Brand: "Ubiquiti", Category: "Security & Access", "Retail Price AED": 420, Description: "", SpecType: "mount"},
  {ID: "25", Name: "UVC-G6-PTZ-W", SKU: "uvc-g6-ptz-w-25", Brand: "Ubiquiti", Category: "Security & Access", "Retail Price AED": 1665, Description: "", SpecType: "camera_ptz"},
  {ID: "26", Name: "KNX-IP Router", SKU: "knx-ip-router-26", Brand: "GIRA", Category: "Network equipment", "Retail Price AED": 2568, Description: "", SpecType: "knx_ip_router"},
  {ID: "27", Name: "U7 Outdoor ‚ All-weather WiFi 7 AP with 4 spatial streams, an integrated directional super antenna, and versatile mounting options.", SKU: "u7-outdoor-all-weather-wifi-7-ap-with-4-spatial-streams-an-integrated-directional-super-antenna-and-versatile-mounting-options-27", Brand: "Ubiquiti", Category: "Network equipment", "Retail Price AED": 690, Description: "", SpecType: "wifi_ap"},
  {ID: "28", Name: "Ubiquiti Networks U7 Pro Tri-Band Wi-Fi 7 Access Point", SKU: "ubiquiti-networks-u7-pro-tri-band-wi-fi-7-access-point-28", Brand: "Ubiquiti", Category: "Network equipment", "Retail Price AED": 690, Description: "", SpecType: "wifi_ap"},
  {ID: "29", Name: "Ubiquiti UniFi Cloud Gateway Fiber Router – Full UniFi OS, 5x 2.5GbE, 2x SFP+, NVMe SSD Slot, 30W PoE+ Port", SKU: "ubiquiti-unifi-cloud-gateway-fiber-router-full-unifi-os-5x-2-5gbe-2x-sfp-nvme-ssd-slot-30w-poe-port-29", Brand: "Ubiquiti", Category: "Network equipment", "Retail Price AED": 1225, Description: "", SpecType: "router_gateway"},
  {ID: "30", Name: "Ekinex Dual RJ45 (Cat6) Network Port", SKU: "ekinex-dual-rj45-cat6-network-port-30", Brand: "Ekinex", Category: "Network equipment", "Retail Price AED": 1064, Description: "", SpecType: "rj45_dual_cat6_outlet"},
  {ID: "31", Name: "Pro HD 24 PoE‚ Professional-grade, Layer 3 Etherlighting‚Ñ¢ switch with (2) 10 GbE PoE++, (22) 2.5 GbE PoE++, and (4) 10G SFP+ ports.", SKU: "pro-hd-24-poe-professional-grade-layer-3-etherlighting-switch-with-2-10-gbe-poe-22-2-5-gbe-poe-and-4-10g-sfp-ports-31", Brand: "Ubiquiti", Category: "Network equipment", "Retail Price AED": 3680, Description: "", SpecType: "poe_switch"},
  {ID: "32", Name: "Ubiquiti UniFi U7 Pro XG WiFi 7 Tri Band Access Point with 10 GbE Uplink", SKU: "ubiquiti-unifi-u7-pro-xg-wifi-7-tri-band-access-point-with-10-gbe-uplink-32", Brand: "Ubiquiti", Category: "Network equipment", "Retail Price AED": 850, Description: "", SpecType: "wifi_access_point"},
  {ID: "33", Name: "Ubiquiti USW-Pro-XG-8-PoE, UniFi Pro XG 8 PoE", SKU: "ubiquiti-usw-pro-xg-8-poe-unifi-pro-xg-8-poe-33", Brand: "Ubiquiti", Category: "Network equipment", "Retail Price AED": 2415, Description: "", SpecType: "poe_switch"},
  {ID: "34", Name: "Dream Machine Pro 10G Cloud Gateway with 100+ UniFi device / 1,000+ client support and 3.5 Gbps IPS routing. Includes full UniFi application suite for device management", SKU: "dream-machine-pro-10g-cloud-gateway-with-100-unifi-device-1-000-client-support-and-3-5-gbps-ips-routing-includes-full-unifi-application-suite-for-device-management-34", Brand: "Ubiquiti", Category: "Network equipment", "Retail Price AED": 1574, Description: "", SpecType: "gateway_router"},
  {ID: "35", Name: "KNX Dimmer 90-230V~50/60Hz 4-channels", SKU: "knx-dimmer-90-230v-50-60hz-4-channels-35", Brand: "Ekinex", Category: "Lighting Control", "Retail Price AED": 3273, Description: "", SpecType: "knx_phase_dimmer"},
  {ID: "36", Name: "Dali cable, KNX cable, Cat6, HA Panel + Accessories", SKU: "dali-cable-knx-cable-cat6-ha-panel-accessories-36", Brand: "tba", Category: "Lighting control", "Retail Price AED": 5890, Description: "", SpecType: "cables_panels_accessories"},
  {ID: "37", Name: "KNX switching actuator 16-gang, 16 A", SKU: "knx-switching-actuator-16-gang-16-a-37", Brand: "GIRA", Category: "Lighting control", "Retail Price AED": 1910, Description: "", SpecType: "knx_relay_actuator"},
  {ID: "38", Name: "4-fold binary output", SKU: "4-fold-binary-output-38", Brand: "Ekinex", Category: "Lighting control", "Retail Price AED": 1456, Description: "", SpecType: "knx_relay_actuator"},
  {ID: "39", Name: "Actuator for on|off lighting groups (8 channel)", SKU: "actuator-for-on-off-lighting-groups-8-channel-39", Brand: "tba", Category: "Lighting control", "Retail Price AED": 1590, Description: "", SpecType: "relay_actuator"},
  {ID: "40", Name: "Dali cable, KNX cable, Cat7, HA Panel + Accessories", SKU: "dali-cable-knx-cable-cat7-ha-panel-accessories-40", Brand: "tba", Category: "Lighting control", "Retail Price AED": 5890, Description: "", SpecType: "cables_panels_accessories"},
  {ID: "41", Name: "DALI control (for spots, tracks) (64 elements)", SKU: "dali-control-for-spots-tracks-64-elements-41", Brand: "tba", Category: "Lighting control", "Retail Price AED": 2988, Description: "", SpecType: "dali_controller"},
  {ID: "42", Name: "DALI relay", SKU: "dali-relay-42", Brand: "tba", Category: "Lighting control", "Retail Price AED": 220, Description: "", SpecType: "dali_relay"},
  {ID: "43", Name: "Interface 64 X2. KNX-DALI Interface (2 channels, up to 64 devices per channel)", SKU: "interface-64-x2-knx-dali-interface-2-channels-up-to-64-devices-per-channel-43", Brand: "Sonos", Category: "Lighting control", "Retail Price AED": 3240, Description: "", SpecType: "knx_dali_gateway"},
  {ID: "44", Name: "KNX / DALI Gateway 2 channels", SKU: "knx-dali-gateway-2-channels-44", Brand: "GIRA", Category: "Lighting control", "Retail Price AED": 3240, Description: "", SpecType: "knx_dali_gateway"},
  {ID: "45", Name: "Box for irrigation", SKU: "box-for-irrigation-45", Brand: "tba", Category: "Irrigation", "Retail Price AED": 350, Description: "", SpecType: "irrigation_box"},
  {ID: "46", Name: "Smart irrigation system 1-8 zones (Yardian Pro)", SKU: "smart-irrigation-system-1-8-zones-yardian-pro-46", Brand: "Yardian", Category: "Irrigation", "Retail Price AED": 350, Description: "", SpecType: "irrigation_controller"},
  {ID: "47", Name: "8-fold pushbutton - LED RGB", SKU: "8-fold-pushbutton-led-rgb-47", Brand: "Ekinex", Category: "Control hardware", "Retail Price AED": 2528, Description: "", SpecType: "keypad_8fold"},
  {ID: "48", Name: "E2E-TP-8: 4-fold pushbutton", SKU: "e2e-tp-8-4-fold-pushbutton-48", Brand: "Ekinex", Category: "Control hardware", "Retail Price AED": 2084, Description: "", SpecType: "keypad_4fold"},
  {ID: "49", Name: "EK-E2E-TP-8: 4-fold pushbutton (custom buttons)", SKU: "ek-e2e-tp-8-4-fold-pushbutton-custom-buttons-49", Brand: "Ekinex", Category: "Control hardware", "Retail Price AED": 2150, Description: "", SpecType: "keypad_4fold"},
  {ID: "50", Name: "Ipad 10.9 + Black frame + charger in wall", SKU: "ipad-10-9-black-frame-charger-in-wall-50", Brand: "Apple", Category: "Control hardware", "Retail Price AED": 3800, Description: "", SpecType: "inwall_tablet"},
  {ID: "51", Name: "Ipad 10.9 + Titanium frame + charger in wall", SKU: "ipad-10-9-titanium-frame-charger-in-wall-51", Brand: "Apple", Category: "Control hardware", "Retail Price AED": 3800, Description: "", SpecType: "inwall_tablet"},
  {ID: "52", Name: "KNX Secure multifunctional real presence sensor", SKU: "knx-secure-multifunctional-real-presence-sensor-52", Brand: "tba", Category: "Control hardware", "Retail Price AED": 1516, Description: "", SpecType: "presence_sensor"},
  {ID: "53", Name: "Presence Sensor", SKU: "presence-sensor-53", Brand: "tba", Category: "Control hardware", "Retail Price AED": 1599, Description: "", SpecType: "presence_sensor"},
  {ID: "54", Name: "Zennio up to 6 button custom engraving keypad", SKU: "zennio-up-to-6-button-custom-engraving-keypad-54", Brand: "Zennio", Category: "Control hardware", "Retail Price AED": 1190, Description: "", SpecType: "keypad"},
  {ID: "55", Name: "Zennio up to 6 button custom engraving keypad", SKU: "zennio-up-to-6-button-custom-engraving-keypad-55", Brand: "Zennio", Category: "Control hardware", "Retail Price AED": 1190, Description: "", SpecType: "keypad"},
  {ID: "56", Name: "Room temperature controller ER2", SKU: "room-temperature-controller-er2-56", Brand: "Ekinex", Category: "Climate Control (HVAC)", "Retail Price AED": 2218, Description: "", SpecType: "keypad_thermostat_set"},
  {ID: "57", Name: "Ekinex Keypad, Thermostat & UK Power Socket Set with Custom Rockers (Fenix NTM Grey)", SKU: "ekinex-keypad-thermostat-uk-power-socket-set-with-custom-rockers-fenix-ntm-grey-57", Brand: "Ekinex", Category: "Climate control", "Retail Price AED": 1516, Description: "", SpecType: "keypad_thermostat_set"},
  {ID: "58", Name: "Fancoil controller 3 speed and 0-10V", SKU: "fancoil-controller-3-speed-and-0-10v-58", Brand: "Ekinex", Category: "Climate control", "Retail Price AED": 2094, Description: "", SpecType: "knx_bus_cable"},
  {ID: "59", Name: "Zennio thermostat (Capacitive touch panel)", SKU: "zennio-thermostat-capacitive-touch-panel-59", Brand: "Zennio", Category: "Climate control", "Retail Price AED": 1850, Description: "", SpecType: "knx_touch_panel"},
  {ID: "60", Name: "EK-E73-TP: Room temperature controller / EK-E2E-TP-8: 8-fold pushbutton (custom buttons)", SKU: "ek-e73-tp-room-temperature-controller-ek-e2e-tp-8-8-fold-pushbutton-custom-buttons-60", Brand: "Ekinex", Category: "Climate control", "Retail Price AED": 4471, Description: "", SpecType: "keypad_thermostat_set"},
  {ID: "61", Name: "BOX FC 0-10V KNX fan coil unite actuator. ( 0-10) valve", SKU: "box-fc-0-10v-knx-fan-coil-unite-actuator-0-10-valve-61", Brand: "GIRA", Category: "Climate control", "Retail Price AED": 1620, Description: "", SpecType: "knx_fancoil_controller"},
  {ID: "62", Name: "BOX FC 0-10V VALVE Gira KNX fan coil unit actuator (0-10V valve)", SKU: "box-fc-0-10v-valve-gira-knx-fan-coil-unit-actuator-0-10v-valve-62", Brand: "GIRA", Category: "Climate control", "Retail Price AED": 1620, Description: "", SpecType: "knx_fancoil_controller"},
  {ID: "63", Name: "Ekinex Keypad & Thermostat Set with Custom Rockers", SKU: "ekinex-keypad-thermostat-set-with-custom-rockers-63", Brand: "Ekinex", Category: "Climate control", "Retail Price AED": 1516, Description: "", SpecType: "keypad_thermostat_set"},
  {ID: "64", Name: "Ekinex Keypad with Integrated Thermostat & Custom Rockers", SKU: "ekinex-keypad-with-integrated-thermostat-custom-rockers-64", Brand: "Ekinex", Category: "Climate control", "Retail Price AED": 1516, Description: "", SpecType: "keypad_thermostat_set"},
  {ID: "65", Name: "Curtains and compatible track (KIT) v2", SKU: "curtains-and-compatible-track-kit-v2-65", Brand: "tba", Category: "Automated shading", "Retail Price AED": 1780, Description: "", SpecType: "curtain_motor_kit"},
  {ID: "66", Name: "Roller Blinds KNX motor (Supply Only ‚- Roller Blinds Manufacturer)", SKU: "roller-blinds-knx-motor-supply-only-roller-blinds-manufacturer-66", Brand: "tba", Category: "Automated shading", "Retail Price AED": 1280, Description: "", SpecType: "roller_blind_motor"},
  {ID: "67", Name: "In-Ceiling Speakers", SKU: "in-ceiling-speakers-67", Brand: "Ekinex", Category: "Audio system", "Retail Price AED": 1890, Description: "", SpecType: "non_estimatable_accessory"},
  {ID: "68", Name: "Outdoor Speakers by Sonos and Sonance (pair)", SKU: "outdoor-speakers-by-sonos-and-sonance-pair-68", Brand: "Sonos", Category: "Audio system", "Retail Price AED": 3800, Description: "", SpecType: "speaker_outdoor_pair"},
  {ID: "69", Name: "Sonos By Sonance 6.5\" In-ceiling Speakers (pair)", SKU: "sonos-by-sonance-6-5-in-ceiling-speakers-pair-69", Brand: "Sonos", Category: "Audio system", "Retail Price AED": 2799, Description: "", SpecType: "in_ceiling_speakers_pair"},
  {ID: "70", Name: "Control4 CORE1 Controller", SKU: "control4-core1-controller-70", Brand: "Control4", Category: "Audio system", "Retail Price AED": 3677, Description: "", SpecType: "control4_controller"},
  {ID: "71", Name: "Multiroom amplifire sonos", SKU: "multiroom-amplifire-sonos-71", Brand: "Sonos", Category: "Audio system", "Retail Price AED": 3389, Description: "", SpecType: "amplifier"},
  {ID: "72", Name: "Sonos Amplifier", SKU: "sonos-amplifier-72", Brand: "Sonos", Category: "Audio system", "Retail Price AED": 3389, Description: "", SpecType: "amplifier"},
  {ID: "73", Name: "Sonos era 100", SKU: "sonos-era-100-73", Brand: "Sonos", Category: "Audio system", "Retail Price AED": 1149, Description: "", SpecType: "speaker"},
  {ID: "74", Name: "in-Ceiling Mount for Sonos ERA 100, Sonos One/One SL - Black/White", SKU: "in-ceiling-mount-for-sonos-era-100-sonos-one-one-sl-black-white-74", Brand: "tba", Category: "Audio system", "Retail Price AED": 950, Description: "", SpecType: "mount"},
  {ID: "75", Name: "Speaker Wire 12/2 speaker wire", SKU: "speaker-wire-12-2-speaker-wire-75", Brand: "tba", Category: "Audio system", "Retail Price AED": 1100, Description: "", SpecType: "speaker_wire"}
];

export const ROOM_DEFINITIONS: Record<string, any> = {
  "Living Room": { default_functions: ["Lighting", "Climate", "Curtains", "AV", "Electrical"], dali_density: 0.8, wifi: { access_points: 1 }, climate_zone: true, socket_density: 0.2 },
  "Bedroom": { default_functions: ["Lighting", "Climate", "Curtains", "Electrical"], dali_density: 0.5, wifi: { access_points: 1 }, climate_zone: true, socket_density: 0.25 },
  "Master Bedroom": { default_functions: ["Lighting", "Climate", "Curtains", "AV", "Network", "Security", "Electrical"], dali_density: 0.6, wifi: { access_points: 1 }, climate_zone: true, socket_density: 0.3 },
  "Kitchen": { default_functions: ["Lighting", "Climate", "Electrical"], dali_density: 1.0, wifi: { access_points: 1 }, climate_zone: true, socket_density: 0.4 },
  "Bathroom": { default_functions: ["Lighting", "Exhaust Fan", "Electrical"], dali_density: 0.6, wifi: { access_points: 0 }, climate_zone: false, socket_density: 0.1 },
  "Office": { default_functions: ["Lighting", "Climate", "Network", "Electrical"], dali_density: 0.7, wifi: { access_points: 1 }, climate_zone: true, socket_density: 0.5 },
  "Corridor": { default_functions: ["Lighting", "Electrical"], dali_density: 0.3, wifi: { access_points: 0 }, climate_zone: false, socket_density: 0.1 },
  "STORAGE": { default_functions: ["Lighting", "Electrical"], dali_density: 0.2, wifi: { access_points: 0 }, climate_zone: false, socket_density: 0.1 },
  "ENTRY": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "FOYE": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "HAAL": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "MAID": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "DINING": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "DINING ROOM": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "TERRACE": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "GARAGE": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "WASH": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "STAIR HALL": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "STUDY": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "BALCONY": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "DRESSING": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "LAUNDRY": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 }
};

const BASE_PROPERTY_PRESETS: PropertyPreset[] = [
  {
    id: "preset-3br-apt",
    name: "3 Bedroom Apartment",
    rooms: [
      { roomType: "Living Room", count: 1 },
      { roomType: "Kitchen", count: 1 },
      { roomType: "Corridor", count: 1 },
      { roomType: "Master Bedroom", count: 1 },
      { roomType: "Bedroom", count: 2 }
    ]
  },
  {
    id: "preset-villa-small",
    name: "Small Villa",
    rooms: [
      { roomType: "Living Room", count: 2 },
      { roomType: "Kitchen", count: 1 },
      { roomType: "Bedroom", count: 2 },
      { roomType: "Master Bedroom", count: 1 },
      { roomType: "Bathroom", count: 3 },
      { roomType: "Office", count: 1 },
      { roomType: "Corridor", count: 2 }
    ]
  }
];

const mergePropertyPresets = (
  base: PropertyPreset[],
  extras: PropertyPreset[]
): PropertyPreset[] => {
  const merged = new Map<string, PropertyPreset>();
  base.forEach((preset) => merged.set(preset.id, preset));
  extras.forEach((preset) => {
    if (!merged.has(preset.id)) {
      merged.set(preset.id, preset);
    }
  });
  return Array.from(merged.values());
};

export const DEFAULT_PROPERTY_PRESETS: PropertyPreset[] = mergePropertyPresets(
  BASE_PROPERTY_PRESETS,
  projectPropertyPresets as PropertyPreset[]
);

// Default category definitions for configurable room planner
export const DEFAULT_CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  {
    key: 'lighting',
    title: 'Smart Lighting',
    iconName: 'Zap',
    accentColor: 'amber',
    enabledKey: 'lighting',
    scopeKey: 'lightingControl',
    items: [
      { key: 'onOffLighting', label: 'Switched Circuits', iconName: 'Power', showQuantity: true, defaultQuantity: 2, fieldPath: 'lighting.onOffLighting', quantityPath: 'lighting.onOffRelays', isBoolean: true },
      { key: 'daliLighting', label: 'DALI Fixtures', iconName: 'Sun', showQuantity: true, defaultQuantity: 4, fieldPath: 'lighting.daliLighting', quantityPath: 'lighting.daliBallasts', isBoolean: true },
      { key: 'dimming', label: 'Phase Dimming', iconName: 'Sparkles', showQuantity: true, defaultQuantity: 1, fieldPath: 'lighting.dimming.enabled', quantityPath: 'lighting.dimming.count' },
      { key: 'presenceLighting', label: 'Presence Lighting', iconName: 'Eye', showQuantity: true, defaultQuantity: 1, fieldPath: 'lighting.presenceLighting', quantityPath: 'lighting.presenceLightingCount', isBoolean: true },
      { key: 'scenes', label: 'Lighting Scenes', iconName: 'Star', showQuantity: false, defaultQuantity: 1, fieldPath: 'lighting.scenes', isBoolean: true },
    ]
  },
  {
    key: 'climate',
    title: 'Climate Control (HVAC)',
    iconName: 'Thermometer',
    accentColor: 'blue',
    enabledKey: 'climate',
    scopeKey: 'climate',
    items: [
      { key: 'fcuSystem', label: 'Fan Coil (FCU)', iconName: 'Thermometer', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.fcuSystem.enabled', quantityPath: 'climate.fcuSystem.quantity' },
      { key: 'underfloorSystem', label: 'Underfloor Heating', iconName: 'Waves', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.underfloorSystem.enabled', quantityPath: 'climate.underfloorSystem.quantity' },
      { key: 'vrfSystem', label: 'VRF System', iconName: 'Cog', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.vrfSystem.enabled', quantityPath: 'climate.vrfSystem.quantity' },
      { key: 'fancoilController', label: 'FCU Controller', iconName: 'Settings', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.fancoilController.enabled', quantityPath: 'climate.fancoilController.quantity' },
      { key: 'exhaustFan', label: 'Exhaust Fan', iconName: 'Fan', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.exhaustFan.enabled', quantityPath: 'climate.exhaustFan.quantity' },
      { key: 'freshAir', label: 'Fresh Air', iconName: 'Wind', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.freshAir.enabled', quantityPath: 'climate.freshAir.quantity' },
      { key: 'fcuUnit', label: 'FCU Unit', iconName: 'Box', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.fcuUnit.enabled', quantityPath: 'climate.fcuUnit.quantity' },
      { key: 'dehumidifier', label: 'Dehumidifier', iconName: 'Droplets', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.dehumidifier.enabled', quantityPath: 'climate.dehumidifier.quantity' },
      { key: 'humidifier', label: 'Humidifier', iconName: 'Waves', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.humidifier.enabled', quantityPath: 'climate.humidifier.quantity' },
      { key: 'airPurifier', label: 'Air Purifier', iconName: 'Flower', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.airPurifier.enabled', quantityPath: 'climate.airPurifier.quantity' },
      { key: 'ultrafiltration', label: 'Ultrafiltration', iconName: 'Droplets', showQuantity: true, defaultQuantity: 1, fieldPath: 'climate.ultrafiltration.enabled', quantityPath: 'climate.ultrafiltration.quantity' },
      { key: 'touchPanelControl', label: 'Touch Panel HVAC', iconName: 'Tablet', showQuantity: false, defaultQuantity: 1, fieldPath: 'climate.touchPanelControl', isBoolean: true },
    ]
  },
  {
    key: 'curtains',
    title: 'Curtains & Blinds',
    iconName: 'Box',
    accentColor: 'indigo',
    enabledKey: 'curtains',
    scopeKey: 'shading',
    items: [
      { key: 'curtainMotors', label: 'Curtain Motors', iconName: 'Layout', showQuantity: true, defaultQuantity: 1, fieldPath: 'curtains.curtainMotors.enabled', quantityPath: 'curtains.curtainMotors.quantity' },
      { key: 'blindMotors', label: 'Blind Motors', iconName: 'Layers', showQuantity: true, defaultQuantity: 1, fieldPath: 'curtains.blindMotors.enabled', quantityPath: 'curtains.blindMotors.quantity' },
      { key: 'groupControl', label: 'Group Control', iconName: 'LayoutGrid', showQuantity: false, defaultQuantity: 1, fieldPath: 'curtains.groupControl', isBoolean: true },
      { key: 'conditionalAutomation', label: 'Conditional Automation', iconName: 'Settings', showQuantity: false, defaultQuantity: 1, fieldPath: 'curtains.conditionalAutomation', isBoolean: true },
    ]
  },
  {
    key: 'panels',
    title: 'Control Interfaces',
    iconName: 'Smartphone',
    accentColor: 'purple',
    enabledKey: 'panels',
    scopeKey: 'ui',
    items: [
      { key: 'keypads', label: 'Smart Keypads', iconName: 'LayoutGrid', showQuantity: true, defaultQuantity: 1, fieldPath: 'panels.keypads.enabled', quantityPath: 'panels.keypads.quantity' },
      { key: 'wallTouchPanels', label: 'Wall Touch Panel', iconName: 'Tablet', showQuantity: true, defaultQuantity: 1, fieldPath: 'panels.wallTouchPanels.enabled', quantityPath: 'panels.wallTouchPanels.quantity' },
      { key: 'inWallTablets', label: 'In-Wall Tablet', iconName: 'Tablet', showQuantity: true, defaultQuantity: 1, fieldPath: 'panels.inWallTablets.enabled', quantityPath: 'panels.inWallTablets.quantity' },
      { key: 'thermostats', label: 'Thermostat', iconName: 'Thermometer', showQuantity: true, defaultQuantity: 1, fieldPath: 'panels.thermostats.enabled', quantityPath: 'panels.thermostats.quantity' },
      { key: 'smartphoneControl', label: 'Smartphone Control', iconName: 'Phone', showQuantity: false, defaultQuantity: 1, fieldPath: 'panels.smartphoneControl', isBoolean: true },
      { key: 'homekitIntegration', label: 'HomeKit Integration', iconName: 'Apple', showQuantity: false, defaultQuantity: 1, fieldPath: 'panels.homekitIntegration', isBoolean: true },
    ]
  },
  {
    key: 'security',
    title: 'Security & Access',
    iconName: 'Shield',
    accentColor: 'red',
    enabledKey: 'security',
    scopeKey: 'infrastructure',
    items: [
      { key: 'doorLock', label: 'Smart Door Lock', iconName: 'Lock', showQuantity: true, defaultQuantity: 1, fieldPath: 'security.doorLock.enabled', quantityPath: 'security.doorLock.quantity' },
      { key: 'cameras', label: 'CCTV Camera', iconName: 'Camera', showQuantity: true, defaultQuantity: 1, fieldPath: 'security.cameras.enabled', quantityPath: 'security.cameras.quantity' },
      { key: 'videoStorage', label: 'Video Storage (NVR)', iconName: 'HardDrive', showQuantity: true, defaultQuantity: 1, fieldPath: 'security.videoStorage.enabled', quantityPath: 'security.videoStorage.quantity' },
      { key: 'intercom', label: 'Intercom', iconName: 'Phone', showQuantity: true, defaultQuantity: 1, fieldPath: 'security.intercom.enabled', quantityPath: 'security.intercom.quantity' },
      { key: 'accessController', label: 'Access Controller', iconName: 'Shield', showQuantity: true, defaultQuantity: 1, fieldPath: 'security.accessController.enabled', quantityPath: 'security.accessController.quantity' },
      { key: 'motionSensors', label: 'Motion Sensor', iconName: 'Eye', showQuantity: true, defaultQuantity: 1, fieldPath: 'security.motionSensors.enabled', quantityPath: 'security.motionSensors.quantity' },
      { key: 'videoDoorbell', label: 'Video Doorbell', iconName: 'Bell', showQuantity: true, defaultQuantity: 1, fieldPath: 'security.videoDoorbell.enabled', quantityPath: 'security.videoDoorbell.quantity' },
      { key: 'doorWindowSensors', label: 'Door/Window Sensor', iconName: 'DoorOpen', showQuantity: true, defaultQuantity: 1, fieldPath: 'security.doorWindowSensors.enabled', quantityPath: 'security.doorWindowSensors.quantity' },
    ]
  },
  {
    key: 'audioVideo',
    title: 'Audio / Video',
    iconName: 'Music',
    accentColor: 'rose',
    enabledKey: 'audioVideo',
    scopeKey: 'audio',
    items: [
      { key: 'multiroom', label: 'Multi-room Audio', iconName: 'Radio', showQuantity: true, defaultQuantity: 1, fieldPath: 'audioVideo.multiroom.enabled', quantityPath: 'audioVideo.multiroom.zones' },
      { key: 'homeCinema', label: 'Home Cinema', iconName: 'Tv', showQuantity: true, defaultQuantity: 1, fieldPath: 'audioVideo.homeCinema.enabled', quantityPath: 'audioVideo.homeCinema.quantity' },
      { key: 'speakers', label: 'Ceiling Speakers', iconName: 'Speaker', showQuantity: true, defaultQuantity: 2, fieldPath: 'audioVideo.speakers' },
      { key: 'wallSpeakers', label: 'Wall Speakers', iconName: 'Volume2', showQuantity: true, defaultQuantity: 2, fieldPath: 'audioVideo.wallSpeakers' },
      { key: 'standingSpeakers', label: 'Standing Speakers', iconName: 'Speaker', showQuantity: true, defaultQuantity: 2, fieldPath: 'audioVideo.standingSpeakers' },
    ]
  },
  {
    key: 'electrical',
    title: 'Standard Electrical',
    iconName: 'Plug',
    accentColor: 'slate',
    enabledKey: 'electrical',
    scopeKey: 'sockets',
    items: [
      { key: 'sockets', label: 'Power Sockets', iconName: 'Plug', showQuantity: true, defaultQuantity: 4, fieldPath: 'electrical.sockets' },
      { key: 'switches', label: 'Switches', iconName: 'Power', showQuantity: true, defaultQuantity: 2, fieldPath: 'electrical.switches' },
      { key: 'unifiedDesign', label: 'Unified Design', iconName: 'Star', showQuantity: false, defaultQuantity: 1, fieldPath: 'electrical.unifiedDesign', isBoolean: true },
    ]
  },
  {
    key: 'network',
    title: 'Network',
    iconName: 'Wifi',
    accentColor: 'emerald',
    enabledKey: 'network',
    scopeKey: 'network',
    items: [
      { key: 'accessPoints', label: 'Access Points', iconName: 'Wifi', showQuantity: true, defaultQuantity: 1, fieldPath: 'network.accessPoints.enabled', quantityPath: 'network.accessPoints.quantity' },
      { key: 'switches', label: 'Network Switch', iconName: 'Router', showQuantity: true, defaultQuantity: 1, fieldPath: 'network.switches.enabled', quantityPath: 'network.switches.quantity' },
      { key: 'routers', label: 'Routers', iconName: 'Router', showQuantity: true, defaultQuantity: 1, fieldPath: 'network.routers.enabled', quantityPath: 'network.routers.quantity' },
      { key: 'dataPoints', label: 'Ethernet Ports', iconName: 'Plug', showQuantity: true, defaultQuantity: 2, fieldPath: 'network.dataPoints' },
    ]
  },
  {
    key: 'specialFunction',
    title: 'Special Function',
    iconName: 'Cog',
    accentColor: 'cyan',
    enabledKey: 'specialFunction',
    scopeKey: 'infrastructure',
    items: [
      { key: 'irrigation', label: 'Irrigation', iconName: 'Sprout', showQuantity: true, defaultQuantity: 1, fieldPath: 'specialFunction.irrigation.enabled', quantityPath: 'specialFunction.irrigation.zones' },
      { key: 'poolControl', label: 'Pool Control', iconName: 'Waves', showQuantity: true, defaultQuantity: 1, fieldPath: 'specialFunction.poolControl.enabled', quantityPath: 'specialFunction.poolControl.quantity' },
      { key: 'sauna', label: 'Sauna', iconName: 'Thermometer', showQuantity: true, defaultQuantity: 1, fieldPath: 'specialFunction.sauna.enabled', quantityPath: 'specialFunction.sauna.quantity' },
      { key: 'other', label: 'Other', iconName: 'MoreHorizontal', showQuantity: true, defaultQuantity: 1, fieldPath: 'specialFunction.other.enabled', quantityPath: 'specialFunction.other.quantity' },
    ]
  }
];


import { CsvProduct, RoomDefinition, PropertyPreset } from "./types";

// Wonder Smart Home Product Database - Updated January 2026
export const DEFAULT_CSV_DATA: CsvProduct[] = [
  // Lighting Control
  { "ID": "dali-cable-001", "Name": "Dali cable, KNX cable, Cat6, HA Panel + Accessories", "SKU": "tba|dali-cable-kit", "Brand": "TBA", "Category": "Lighting control", "Retail Price AED": 5890, "Description": "Complete cabling kit for DALI and KNX systems" },
  { "ID": "knx-relay-16ch", "Name": "KNX switching actuator 16-gang, 16 A", "SKU": "gira|knx-relay-16", "Brand": "GIRA", "Category": "Lighting control", "Retail Price AED": 1910, "Description": "16-channel relay actuator for lighting control" },
  { "ID": "dimming-actuator-001", "Name": "DIN rail universal dimming actuator (RLC, LED, CFL)", "SKU": "tba|dimming-actuator", "Brand": "TBA", "Category": "System equipment", "Retail Price AED": 992, "Description": "4-channel universal dimmer" },
  { "ID": "knx-dali-gw-2ch", "Name": "KNX / DALI Gateway 2 channels", "SKU": "gira|knx-dali-gw", "Brand": "GIRA", "Category": "Lighting control", "Retail Price AED": 3240, "Description": "2-channel DALI gateway, up to 64 devices per channel" },
  { "ID": "dali-controller-64", "Name": "DALI control (for spots, tracks) (64 elements)", "SKU": "tba|dali-controller", "Brand": "TBA", "Category": "Lighting control", "Retail Price AED": 2988, "Description": "DALI controller for up to 64 fixtures" },
  { "ID": "knx-phase-dimmer", "Name": "KNX Dimmer 90-230V~50/60Hz 4-channels", "SKU": "ekinex|knx-dimmer", "Brand": "Ekinex", "Category": "System equipment", "Retail Price AED": 3273, "Description": "4-channel phase-cut dimmer" },
  { "ID": "relay-8ch", "Name": "Actuator for on|off lighting groups (8 channel)", "SKU": "tba|relay-8ch", "Brand": "TBA", "Category": "Lighting control", "Retail Price AED": 1590, "Description": "8-channel relay actuator" },
  { "ID": "binary-output-4ch", "Name": "4-fold binary output", "SKU": "ekinex|binary-4", "Brand": "Ekinex", "Category": "Lighting control", "Retail Price AED": 1456, "Description": "4-channel binary output module" },
  
  // Sensors
  { "ID": "presence-sensor-001", "Name": "Presence Sensor", "SKU": "tba|presence-sensor", "Brand": "TBA", "Category": "Control hardware", "Retail Price AED": 1599, "Description": "Multifunctional presence sensor for automation" },
  { "ID": "presence-sensor-knx", "Name": "KNX Secure multifunctional real presence sensor", "SKU": "tba|knx-presence", "Brand": "TBA", "Category": "Control hardware", "Retail Price AED": 1516, "Description": "KNX secure presence sensor" },
  
  // Climate Control (HVAC)
  { "ID": "fcu-controller-001", "Name": "Fancoil controller 3 speed and 0-10V", "SKU": "ekinex|fcu-ctrl", "Brand": "Ekinex", "Category": "Climate control", "Retail Price AED": 2094, "Description": "FCU controller with 3-speed fan and valve control" },
  { "ID": "fcu-actuator-gira", "Name": "BOX FC 0-10V KNX fan coil unite actuator", "SKU": "gira|fcu-actuator", "Brand": "GIRA", "Category": "Climate control", "Retail Price AED": 1620, "Description": "KNX FCU actuator with 0-10V valve" },
  { "ID": "thermostat-ekinex", "Name": "Room temperature controller ER2", "SKU": "ekinex|thermo-er2", "Brand": "Ekinex", "Category": "Climate Control (HVAC)", "Retail Price AED": 2218, "Description": "Professional room temperature controller" },
  { "ID": "thermostat-zennio", "Name": "Zennio thermostat (Capacitive touch panel)", "SKU": "zennio|thermostat", "Brand": "Zennio", "Category": "Climate control", "Retail Price AED": 1850, "Description": "Capacitive touch thermostat panel" },
  { "ID": "keypad-thermo-set", "Name": "Ekinex Keypad & Thermostat Set with Custom Rockers", "SKU": "ekinex|keypad-thermo", "Brand": "Ekinex", "Category": "Climate control", "Retail Price AED": 1516, "Description": "Combined keypad and thermostat set" },
  { "ID": "keypad-thermo-pro", "Name": "EK-E73-TP: Room temperature controller / EK-E2E-TP-8: 8-fold pushbutton", "SKU": "ekinex|keypad-thermo-pro", "Brand": "Ekinex", "Category": "Climate control", "Retail Price AED": 4471, "Description": "Advanced room controller with 8-fold pushbutton" },
  
  // Multifunction Actuators
  { "ID": "multi-actuator-4ch", "Name": "KNX multifunction actuator with KNX Secure - 4 outputs 16 A (FOR FCU)", "SKU": "sonos|multi-4", "Brand": "Sonos", "Category": "System equipment", "Retail Price AED": 1260, "Description": "4-output multifunction actuator for FCU" },
  { "ID": "multi-actuator-8ch", "Name": "KNX multifunction actuator with KNX Secure - 8 outputs 16 A", "SKU": "sonos|multi-8", "Brand": "Sonos", "Category": "System equipment", "Retail Price AED": 1444, "Description": "8-output multifunction actuator" },
  { "ID": "multi-actuator-12ch", "Name": "KNX multifunction actuator with KNX Secure - 12 outputs 16 A", "SKU": "sonos|multi-12", "Brand": "Sonos", "Category": "System equipment", "Retail Price AED": 2158, "Description": "12-output multifunction actuator" },
  { "ID": "universal-actuator", "Name": "Universal actuator", "SKU": "tba|universal-act", "Brand": "TBA", "Category": "System equipment", "Retail Price AED": 1290, "Description": "Universal actuator module" },
  
  // Automated Shading
  { "ID": "curtain-motor-kit", "Name": "Curtains and compatible track (KIT) v2", "SKU": "tba|curtain-kit", "Brand": "TBA", "Category": "Automated shading", "Retail Price AED": 1780, "Description": "Complete curtain motor and track kit" },
  { "ID": "roller-blind-motor", "Name": "Roller Blinds KNX motor (Supply Only)", "SKU": "tba|roller-motor", "Brand": "TBA", "Category": "Automated shading", "Retail Price AED": 1280, "Description": "KNX roller blind motor" },
  
  // User Interfaces & Control Hardware
  { "ID": "keypad-8fold", "Name": "8-fold pushbutton - LED RGB", "SKU": "ekinex|keypad-8", "Brand": "Ekinex", "Category": "Control hardware", "Retail Price AED": 2528, "Description": "8-button keypad with RGB LED feedback" },
  { "ID": "keypad-4fold", "Name": "E2E-TP-8: 4-fold pushbutton", "SKU": "ekinex|keypad-4", "Brand": "Ekinex", "Category": "Control hardware", "Retail Price AED": 2084, "Description": "4-button pushbutton panel" },
  { "ID": "keypad-zennio-6", "Name": "Zennio up to 6 button custom engraving keypad", "SKU": "zennio|keypad-6", "Brand": "Zennio", "Category": "Control hardware", "Retail Price AED": 1190, "Description": "Custom engraved 6-button keypad" },
  { "ID": "ipad-inwall-black", "Name": "Ipad 10.9 + Black frame + charger in wall", "SKU": "apple|ipad-inwall-blk", "Brand": "Apple", "Category": "Control hardware", "Retail Price AED": 3800, "Description": "In-wall iPad with black frame" },
  { "ID": "ipad-inwall-titanium", "Name": "Ipad 10.9 + Titanium frame + charger in wall", "SKU": "apple|ipad-inwall-ti", "Brand": "Apple", "Category": "Control hardware", "Retail Price AED": 3800, "Description": "In-wall iPad with titanium frame" },
  
  // Audio / Video
  { "ID": "sonos-amp", "Name": "Sonos Amplifier", "SKU": "sonos|amp", "Brand": "Sonos", "Category": "Audio system", "Retail Price AED": 3389, "Description": "Multi-room audio amplifier" },
  { "ID": "sonos-era100", "Name": "Sonos era 100", "SKU": "sonos|era100", "Brand": "Sonos", "Category": "Audio system", "Retail Price AED": 1149, "Description": "Smart speaker" },
  { "ID": "sonos-ceiling-pair", "Name": "Sonos By Sonance 6.5\" In-ceiling Speakers (pair)", "SKU": "sonos|ceiling-pair", "Brand": "Sonos", "Category": "Audio system", "Retail Price AED": 2799, "Description": "In-ceiling speaker pair" },
  { "ID": "sonos-outdoor-pair", "Name": "Outdoor Speakers by Sonos and Sonance (pair)", "SKU": "sonos|outdoor-pair", "Brand": "Sonos", "Category": "Audio system", "Retail Price AED": 3800, "Description": "Outdoor speaker pair" },
  { "ID": "in-ceiling-speakers", "Name": "In-Ceiling Speakers", "SKU": "ekinex|ceiling-spk", "Brand": "Ekinex", "Category": "Audio system", "Retail Price AED": 1890, "Description": "In-ceiling speakers" },
  { "ID": "speaker-mount", "Name": "in-Ceiling Mount for Sonos ERA 100", "SKU": "tba|speaker-mount", "Brand": "TBA", "Category": "Audio system", "Retail Price AED": 950, "Description": "Ceiling mount for speakers" },
  { "ID": "speaker-wire", "Name": "Speaker Wire 12/2 speaker wire", "SKU": "tba|speaker-wire", "Brand": "TBA", "Category": "Audio system", "Retail Price AED": 1100, "Description": "12/2 gauge speaker wire" },
  { "ID": "control4-core1", "Name": "Control4 CORE1 Controller", "SKU": "control4|core1", "Brand": "Control4", "Category": "Audio system", "Retail Price AED": 3677, "Description": "Home automation controller" },
  { "ID": "apple-tv-4k", "Name": "Apple TV 4K + Ethernet", "SKU": "apple|tv4k", "Brand": "Apple", "Category": "System equipment", "Retail Price AED": 619, "Description": "Apple TV 4K with Ethernet" },
  
  // Network Equipment
  { "ID": "knx-ip-router", "Name": "KNX-IP Router", "SKU": "gira|knx-ip-router", "Brand": "GIRA", "Category": "Network equipment", "Retail Price AED": 2568, "Description": "KNX to IP router" },
  { "ID": "wifi-ap-u7-outdoor", "Name": "U7 Outdoor WiFi 7 AP", "SKU": "ubiquiti|u7-outdoor", "Brand": "Ubiquiti", "Category": "Network equipment", "Retail Price AED": 690, "Description": "Outdoor WiFi 7 access point" },
  { "ID": "wifi-ap-u7-pro", "Name": "Ubiquiti Networks U7 Pro Tri-Band Wi-Fi 7 Access Point", "SKU": "ubiquiti|u7-pro", "Brand": "Ubiquiti", "Category": "Network equipment", "Retail Price AED": 690, "Description": "WiFi 7 tri-band access point" },
  { "ID": "wifi-ap-u7-xg", "Name": "Ubiquiti UniFi U7 Pro XG WiFi 7 Tri Band Access Point with 10 GbE Uplink", "SKU": "ubiquiti|u7-xg", "Brand": "Ubiquiti", "Category": "Network equipment", "Retail Price AED": 850, "Description": "High-performance WiFi 7 AP" },
  { "ID": "router-ucg-fiber", "Name": "Ubiquiti UniFi Cloud Gateway Fiber Router", "SKU": "ubiquiti|ucg-fiber", "Brand": "Ubiquiti", "Category": "Network equipment", "Retail Price AED": 1225, "Description": "Cloud gateway router with fiber" },
  { "ID": "router-udm-pro", "Name": "Dream Machine Pro 10G Cloud Gateway", "SKU": "ubiquiti|udm-pro", "Brand": "Ubiquiti", "Category": "Network equipment", "Retail Price AED": 1574, "Description": "Enterprise cloud gateway" },
  { "ID": "poe-switch-24", "Name": "Pro HD 24 PoE Professional-grade Layer 3 switch", "SKU": "ubiquiti|poe-24", "Brand": "Ubiquiti", "Category": "Network equipment", "Retail Price AED": 3680, "Description": "24-port PoE++ switch" },
  { "ID": "poe-switch-8", "Name": "Ubiquiti USW-Pro-XG-8-PoE, UniFi Pro XG 8 PoE", "SKU": "ubiquiti|poe-8", "Brand": "Ubiquiti", "Category": "Network equipment", "Retail Price AED": 2415, "Description": "8-port 10G PoE switch" },
  { "ID": "rj45-dual-outlet", "Name": "Ekinex Dual RJ45 (Cat6) Network Port", "SKU": "ekinex|rj45-dual", "Brand": "Ekinex", "Category": "Network equipment", "Retail Price AED": 1064, "Description": "Dual Cat6 wall outlet" },
  
  // Security & Access
  { "ID": "smart-lock-aqara", "Name": "Aqara Smart Door Lock D100", "SKU": "aqara|lock-d100", "Brand": "Aqara", "Category": "Security & Access", "Retail Price AED": 2499, "Description": "Smart door lock with fingerprint" },
  { "ID": "security-hub-aqara", "Name": "Aqara Hub M3", "SKU": "aqara|hub-m3", "Brand": "Aqara", "Category": "Security & Access", "Retail Price AED": 739, "Description": "Security hub for Aqara devices" },
  { "ID": "camera-ptz", "Name": "UVC-G6-PTZ-W", "SKU": "ubiquiti|cam-ptz", "Brand": "Ubiquiti", "Category": "Security & Access", "Retail Price AED": 1665, "Description": "PTZ security camera" },
  { "ID": "camera-mount", "Name": "G5 PTZ Corner Mount", "SKU": "ubiquiti|cam-mount", "Brand": "Ubiquiti", "Category": "Security & Access", "Retail Price AED": 420, "Description": "Corner mount for PTZ camera" },
  { "ID": "hdd-surveillance", "Name": "Western Digital Purple 6TB 3.5'' Surveillance Hard Drive", "SKU": "wd|purple-6tb", "Brand": "Western Digital", "Category": "Security & Access", "Retail Price AED": 609, "Description": "Surveillance-grade HDD" },
  
  // Standard Electrical Hardware
  { "ID": "socket-uk", "Name": "Socket point - UK", "SKU": "ekinex|socket-uk", "Brand": "Ekinex", "Category": "Standard electrical hardware (sockets)", "Retail Price AED": 804, "Description": "UK power socket" },
  { "ID": "socket-uk-1g", "Name": "Socket point - UK 1 gang", "SKU": "ekinex|socket-1g", "Brand": "Ekinex", "Category": "Standard electrical hardware (sockets)", "Retail Price AED": 787, "Description": "Single gang UK socket" },
  { "ID": "socket-uk-2g", "Name": "Socket point - UK 2 gang", "SKU": "ekinex|socket-2g", "Brand": "Ekinex", "Category": "Standard electrical hardware (sockets)", "Retail Price AED": 1868, "Description": "Double gang UK socket" },
  { "ID": "socket-uk-3g", "Name": "Socket point - UK 3 gang", "SKU": "ekinex|socket-3g", "Brand": "Ekinex", "Category": "Standard electrical hardware (sockets)", "Retail Price AED": 1868, "Description": "Triple gang UK socket" },
  { "ID": "socket-uk-usb", "Name": "EK-PWS-UK-USB: Socket point - UK USB", "SKU": "ekinex|socket-usb", "Brand": "Ekinex", "Category": "Standard electrical hardware (sockets)", "Retail Price AED": 964, "Description": "UK socket with USB ports" },
  { "ID": "socket-double-fenix", "Name": "Ekinex Double UK Power Socket Set (Fenix NTM Grey)", "SKU": "ekinex|socket-dbl-fenix", "Brand": "Ekinex", "Category": "Standard electrical hardware (sockets)", "Retail Price AED": 1064, "Description": "Double socket in Fenix grey finish" },
  
  // Core Infrastructure
  { "ID": "knx-psu-1280", "Name": "KNX bus power supply 1280 mA", "SKU": "ekinex|psu-1280", "Brand": "Ekinex", "Category": "System equipment", "Retail Price AED": 2970, "Description": "1280mA KNX power supply" },
  { "ID": "knx-psu-640", "Name": "KNX Universal power supply 640 mA with additional output", "SKU": "gira|psu-640", "Brand": "GIRA", "Category": "System equipment", "Retail Price AED": 1344, "Description": "640mA KNX power supply" },
  { "ID": "knx-coupler", "Name": "KNX Line Coupler", "SKU": "ekinex|coupler", "Brand": "Ekinex", "Category": "System equipment", "Retail Price AED": 1602, "Description": "KNX line/area coupler" },
  { "ID": "knx-ip-interface", "Name": "IP secure interface", "SKU": "gira|ip-interface", "Brand": "GIRA", "Category": "System equipment", "Retail Price AED": 2485, "Description": "KNX IP secure interface" },
  { "ID": "1home-server", "Name": "1Home Server KNX Pro KNX to Matter", "SKU": "1home|server-pro", "Brand": "1Home", "Category": "System equipment", "Retail Price AED": 4999, "Description": "KNX to Matter bridge server" },
  
  // Irrigation
  { "ID": "irrigation-box", "Name": "Box for irrigation", "SKU": "tba|irrigation-box", "Brand": "TBA", "Category": "Irrigation", "Retail Price AED": 350, "Description": "Irrigation controller enclosure" },
  { "ID": "irrigation-controller", "Name": "Smart irrigation system 1-8 zones (Yardian Pro)", "SKU": "yardian|pro", "Brand": "Yardian", "Category": "Irrigation", "Retail Price AED": 350, "Description": "8-zone smart irrigation controller" }
];

export const ROOM_DEFINITIONS: Record<string, RoomDefinition> = {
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
  "TERRACE": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "GARAGE": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "WASH": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "STAIR HALL": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "STUDY": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "BALCONY": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "DRESSING": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 },
  "LAUNDRY": { default_functions: ["Lighting", "Electrical"], dali_density: 0.5, wifi: { access_points: 0 }, climate_zone: true, socket_density: 0.2 }
};

export const DEFAULT_PROPERTY_PRESETS: PropertyPreset[] = [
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

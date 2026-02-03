
import React, { useState, useEffect } from 'react';
import { GlobalSettings, SystemRequirements, CsvProduct } from '../types';
import { Settings, Server, Router, BatteryCharging, Zap, Box, Thermometer, Wifi, Music, Smartphone, Shield, Check, Search, X, Layers, Power, Mic2, Speaker, Calculator, Info, ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react';

interface Props {
  settings: GlobalSettings;
  setSettings: React.Dispatch<React.SetStateAction<GlobalSettings>>;
  requirements: SystemRequirements | null;
  csvData: CsvProduct[];
}

interface SpecConfig {
  id: string;
  label: string;
  specType: string;
  icon: any;
  category: string;
  capacityKey?: keyof CsvProduct;
  defaultCapacity: number;
  unit: string;
  reqKey: keyof SystemRequirements | 'knx_devices';
}

const REQUIREMENT_DESCRIPTIONS: Record<string, string> = {
  knx_devices: "Total count of active bus devices (sensors, actuators, keypads) across all rooms.",
  daliFixtures: "Sum of all individual DALI light fixtures defined in room plans.",
  relayCircuits: "Total On/Off switched lighting circuits aggregated from all rooms.",
  dimmingCircuits: "Total dimmable lighting circuits (excluding DALI) aggregated from all rooms.",
  shutterMotors: "Total motorized window treatments (curtains + blinds) from all rooms.",
  fcuCount: "Number of rooms configured with Fan Coil Unit (FCU) HVAC systems.",
  userInterfaces: "Total number of wall switches/keypads required based on room definitions.",
  thermostatCount: "Number of dedicated climate control points (thermostats) required.",
  touchPanels: "Number of central control touchscreens defined in the plans.",
  presenceSensors: "Total motion/presence sensors calculated based on room area coverage rules.",
  wifiPoints: "Number of Wi-Fi Access Points required to cover the total project area.",
  audioZones: "Number of distinct audio zones enabled in the room planner.",
  speakers: "Total ceiling speakers aggregated from all audio zones.",
  wallSpeakers: "Total wall-mounted speakers aggregated from all audio zones.",
  standingSpeakers: "Total floor-standing speakers aggregated from all audio zones.",
  sockets: "Total electrical power sockets calculated based on room purpose and density.",
};

const SPEC_GROUPS: { title: string; color: string; items: SpecConfig[] }[] = [
  {
    title: 'Core Infrastructure',
    color: 'text-blue-500',
    items: [
      { id: 'psu', label: 'System Power Supply', specType: 'knx_power_supply', icon: BatteryCharging, category: 'Infrastructure', reqKey: 'knx_devices', capacityKey: 'KnxPsuBusOutput_mA', defaultCapacity: 640, unit: 'mA' },
      { id: 'gateway', label: 'DALI Gateway', specType: 'knx_dali_gateway', icon: Router, category: 'Lighting Control', reqKey: 'daliFixtures', capacityKey: 'DaliMaxAddresses', defaultCapacity: 64, unit: 'Lights' },
      { id: 'router', label: 'IP Router / Interface', specType: 'knx_ip_interface', icon: Server, category: 'Infrastructure', reqKey: 'knx_devices', defaultCapacity: 1, unit: 'System' },
    ]
  },
  {
    title: 'Control Actuators',
    color: 'text-amber-500',
    items: [
      { id: 'relay', label: 'Relay Actuator (On/Off)', specType: 'knx_relay_actuator', icon: Zap, category: 'Lighting', reqKey: 'relayCircuits', capacityKey: 'Channels', defaultCapacity: 8, unit: 'Circuits' },
      { id: 'dimmer', label: 'Phase Dimmer', specType: 'knx_phase_dimmer', icon: Zap, category: 'Lighting', reqKey: 'dimmingCircuits', capacityKey: 'Channels', defaultCapacity: 4, unit: 'Circuits' },
      { id: 'blind', label: 'Shutter/Blind Actuator', specType: 'knx_blind_actuator', icon: Box, category: 'Shading', reqKey: 'shutterMotors', capacityKey: 'Channels', defaultCapacity: 4, unit: 'Motors' },
      { id: 'fcu', label: 'HVAC Controller (FCU)', specType: 'knx_fancoil_controller', icon: Thermometer, category: 'Climate', reqKey: 'fcuCount', defaultCapacity: 1, unit: 'Zones' },
    ]
  },
  {
    title: 'User Interfaces & Sensors',
    color: 'text-purple-500',
    items: [
      { id: 'keypad', label: 'Standard Wall Keypad', specType: 'knx_wall_keypad', icon: Smartphone, category: 'UI', reqKey: 'userInterfaces', defaultCapacity: 1, unit: 'Unit' },
      { id: 'thermostat', label: 'Room Thermostat', specType: 'knx_room_thermostat', icon: Thermometer, category: 'UI', reqKey: 'thermostatCount', defaultCapacity: 1, unit: 'Unit' },
      { id: 'panel', label: 'Touch Panel', specType: 'touch_panel', icon: Settings, category: 'UI', reqKey: 'touchPanels', defaultCapacity: 1, unit: 'Unit' },
      { id: 'sensor', label: 'Presence Sensor', specType: 'knx_presence_detector', icon: Shield, category: 'Sensors', reqKey: 'presenceSensors', defaultCapacity: 1, unit: 'Unit' },
    ]
  },
  {
    title: 'Network & Audio',
    color: 'text-emerald-500',
    items: [
      { id: 'ap', label: 'Wi-Fi Access Point', specType: 'network_access_point', icon: Wifi, category: 'Network', reqKey: 'wifiPoints', defaultCapacity: 1, unit: 'Unit' },
      { id: 'amp', label: 'Audio Amplifier', specType: 'audio_amp', icon: Mic2, category: 'Audio', reqKey: 'audioZones', defaultCapacity: 1, unit: 'Zone' },
      { id: 'speaker_ceiling', label: 'Ceiling Speaker', specType: 'speaker_ceiling', icon: Speaker, category: 'Audio', reqKey: 'speakers', defaultCapacity: 1, unit: 'Unit' },
      { id: 'speaker_wall', label: 'Wall Speaker', specType: 'speaker_wall', icon: Speaker, category: 'Audio', reqKey: 'wallSpeakers', defaultCapacity: 1, unit: 'Unit' },
      { id: 'speaker_standing', label: 'Standing Speaker', specType: 'speaker_standing', icon: Speaker, category: 'Audio', reqKey: 'standingSpeakers', defaultCapacity: 1, unit: 'Unit' },
    ]
  },
  {
    title: 'Electrical Fittings',
    color: 'text-slate-500',
    items: [
      { id: 'socket', label: 'Power Socket', specType: 'socket', icon: Power, category: 'Electrical', reqKey: 'sockets', defaultCapacity: 1, unit: 'Unit' },
    ]
  }
];

const ProductSelectorModal = ({ 
  isOpen, 
  onClose, 
  specConfig, 
  products = [], 
  currentSku, 
  onSelect 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  specConfig: SpecConfig | null, 
  products?: CsvProduct[], 
  currentSku?: string, 
  onSelect: (sku: string) => void 
}) => {
  const [search, setSearch] = useState("");
 
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !specConfig) return null;

  const filtered = (products || []).filter(p => 
    p.SpecType === specConfig.specType && 
    (String(p.Name || '').toLowerCase().includes(search.toLowerCase()) || 
     String(p.Brand || '').toLowerCase().includes(search.toLowerCase()) ||
     String(p.SKU || '').toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl max-h-[80vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
           <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Select Standard Model</h3>
              <div className="text-lg font-bold text-slate-800">{specConfig.label}</div>
           </div>
           <button onClick={onClose}><X className="w-6 h-6 text-slate-400 hover:text-slate-600" /></button>
        </div>
        <div className="p-4 border-b border-slate-100">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                autoFocus
                type="text" 
                placeholder="Search products..." 
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
           </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50/50">
           <button 
              onClick={() => { onSelect(""); onClose(); }}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between group ${!currentSku ? 'border-blue-500 bg-blue-50/50' : 'border-dashed border-slate-300 bg-white hover:border-slate-400'}`}
           >
              <div>
                 <div className={`text-sm font-black uppercase tracking-wide ${!currentSku ? 'text-blue-700' : 'text-slate-600'}`}>Auto-Assign (Cheapest/Preferred)</div>
                 <div className="text-xs text-slate-400 mt-0.5">Let the system calculate based on price and brand preferences.</div>
              </div>
              {!currentSku && <CheckCircle className="w-5 h-5 text-blue-600" />}
           </button>

           {filtered.map(p => {
              const isSelected = currentSku === p.SKU;
              const price = parseFloat(String(p["Retail Price AED"] || 0));
              const capacity = specConfig.capacityKey ? Number(p[specConfig.capacityKey] || p.Channels || 0) : specConfig.defaultCapacity;
              
              let capacityDisplay = `${capacity} ${specConfig.unit}`;
              if (specConfig.id === 'blind') capacityDisplay = `${Math.floor(Number(p.Channels || 0)/2)} Motors`; 

              return (
                <button 
                   key={p.SKU}
                   onClick={() => { onSelect(p.SKU); onClose(); }}
                   className={`w-full text-left p-4 rounded-xl border transition-all shadow-sm hover:shadow-md relative overflow-hidden group ${isSelected ? 'border-blue-500 bg-white ring-1 ring-blue-500/20' : 'border-slate-200 bg-white hover:border-blue-300'}`}
                >
                   <div className="flex justify-between items-start mb-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{p.Brand}</span>
                      <span className="text-sm font-black text-slate-900">{price.toLocaleString()} <span className="text-[10px] text-slate-400 font-bold">AED</span></span>
                   </div>
                   <div className="font-bold text-sm text-slate-800 mb-1 pr-10">{p.Name}</div>
                   <div className="text-xs text-slate-500 line-clamp-1 mb-2 opacity-80">{p.Description}</div>
                   
                   <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 border-t border-slate-50 pt-2 mt-2">
                      <span className="font-mono bg-slate-50 px-1.5 py-0.5 rounded">{p.SKU}</span>
                      <span className="flex items-center gap-1 text-blue-600"><Layers className="w-3 h-3" /> Capacity: {capacityDisplay}</span>
                   </div>
                   
                   {isSelected && <div className="absolute top-0 right-0 w-8 h-8 bg-blue-500 rounded-bl-xl flex items-center justify-center"><Check className="w-4 h-4 text-white" /></div>}
                </button>
              );
           })}
        </div>
      </div>
    </div>
  );
};

const CheckCircle = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);

export const TechSpecs: React.FC<Props> = ({ settings, setSettings, requirements, csvData = [] }) => {
  const [modalConfig, setModalConfig] = useState<SpecConfig | null>(null);
  const [expandedLogic, setExpandedLogic] = useState<string | null>(null);
  const [showZeroRequirements, setShowZeroRequirements] = useState(false);

  const getRequirementValue = (key: string): number => {
    if (!requirements) return 0;
    if (key === 'knx_devices') {
       return Math.ceil(requirements.relayCircuits / 8) + 
              Math.ceil(requirements.dimmingCircuits / 4) + 
              Math.ceil(requirements.shutterMotors / 4) +
              requirements.hvacZones +
              requirements.presenceSensors +
              requirements.userInterfaces;
    }
    return (requirements as any)[key] || 0;
  };

  const handleSelectProduct = (sku: string) => {
    if (!modalConfig) return;
    setSettings(prev => ({
      ...prev,
      standardProducts: {
        ...prev.standardProducts,
        [modalConfig.specType]: sku
      }
    }));
  };

  return (
    <div className="h-full bg-slate-50 flex flex-col">
      <div className="bg-white border-b border-slate-200 px-8 py-6 shadow-sm shrink-0">
         <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                  <Calculator className="w-6 h-6" />
               </div>
               <div>
                  <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">System Standards & Math</h2>
                  <p className="text-xs font-medium text-slate-500">Configure products and understand calculation logic.</p>
               </div>
            </div>
            <div className="flex items-center gap-6 shrink-0">
               <label className="flex items-center gap-2.5 cursor-pointer group bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl hover:bg-white hover:border-indigo-300 transition-all shadow-sm">
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={showZeroRequirements} 
                      onChange={() => setShowZeroRequirements(!showZeroRequirements)} 
                    />
                    <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-indigo-300 peer-checked:bg-indigo-600 transition-colors"></div>
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all peer-checked:left-4.5 peer-checked:translate-x-full"></div>
                  </div>
                  <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-600 group-hover:text-indigo-700">
                    {showZeroRequirements ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    Show Inactive
                  </span>
               </label>
               <div className="text-right hidden sm:block border-l border-slate-200 pl-6">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Standards</div>
                  <div className="text-2xl font-black text-slate-800">{Object.values(settings.standardProducts || {}).filter(Boolean).length} <span className="text-sm font-bold text-slate-400">Defined</span></div>
               </div>
            </div>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
         <div className="max-w-5xl mx-auto space-y-10 pb-20">
            {SPEC_GROUPS.map((group) => {
               // Calculate items beforehand to check if we should hide the group entirely if no items visible
               const visibleItems = group.items.filter(spec => {
                  const reqValue = getRequirementValue(spec.reqKey);
                  let capacity = spec.defaultCapacity;
                  const product = (csvData || []).find(p => p.SKU === settings.standardProducts?.[spec.specType]);
                  if (product && spec.capacityKey) {
                    capacity = Number(product[spec.capacityKey] || product.Channels || spec.defaultCapacity);
                    if (spec.id === 'blind') capacity = Math.floor(capacity / 2);
                  }
                  
                  let estimatedQty = 0;
                  if (spec.id === 'psu') {
                    const totalCurrent = reqValue * 10;
                    estimatedQty = Math.ceil(totalCurrent / Math.max(1, capacity));
                  } else {
                    estimatedQty = Math.ceil(reqValue / Math.max(1, capacity));
                  }

                  return showZeroRequirements || estimatedQty > 0;
               });

               if (visibleItems.length === 0) return null;

               return (
               <div key={group.title}>
                  <h3 className={`text-xs font-black uppercase tracking-[0.2em] mb-4 ${group.color} flex items-center gap-2`}>
                     <Layers className="w-4 h-4" /> {group.title}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                     {visibleItems.map((spec) => {
                        const currentSku = settings.standardProducts?.[spec.specType];
                        const product = (csvData || []).find(p => p.SKU === currentSku);
                        const reqValue = getRequirementValue(spec.reqKey);
                        
                        let capacity = spec.defaultCapacity;
                        if (product && spec.capacityKey) {
                           capacity = Number(product[spec.capacityKey] || product.Channels || spec.defaultCapacity);
                           if (spec.id === 'blind') capacity = Math.floor(capacity / 2); 
                        }
                        
                        let estimatedQty = 0;
                        let mathString = "";
                        
                        if (spec.id === 'psu') {
                           const totalCurrent = reqValue * 10; 
                           estimatedQty = Math.ceil(totalCurrent / capacity);
                           mathString = `⌈ (${reqValue} devices × 10mA) / ${capacity}mA ⌉ = ${estimatedQty}`;
                        } else {
                           estimatedQty = Math.ceil(reqValue / Math.max(1, capacity));
                           mathString = `⌈ ${reqValue} req / ${capacity} cap ⌉ = ${estimatedQty}`;
                        }

                        if (spec.reqKey === 'daliFixtures' && reqValue === 0 && !showZeroRequirements) return null; 
                        
                        const isExpanded = expandedLogic === spec.id;

                        return (
                           <div 
                              key={spec.id} 
                              className={`bg-white border rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${product ? 'border-indigo-200 ring-1 ring-indigo-50' : 'border-slate-200'}`}
                           >
                              <div className="p-5 flex-1">
                                 {/* HEADER SECTION: Clearly separated items using justify-between */}
                                 <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${product ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                          <spec.icon className="w-5 h-5" />
                                       </div>
                                       <div className="flex flex-col min-w-0">
                                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider leading-none">Required</div>
                                          <div className="text-lg font-black text-slate-800 leading-none mt-1 truncate">
                                             {reqValue} <span className="text-[10px] font-bold text-slate-400">{spec.unit}</span>
                                          </div>
                                       </div>
                                    </div>
                                    
                                    <button 
                                       onClick={() => setModalConfig(spec)}
                                       className={`p-2 rounded-xl transition-all shrink-0 border ${product ? 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100' : 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100'}`}
                                       title="Change Standard Product"
                                    >
                                       <Settings className="w-4 h-4" />
                                    </button>
                                 </div>
                                 
                                 <div className="mb-2">
                                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">{spec.label}</div>
                                    {product ? (
                                       <div className="space-y-1">
                                          <div className="font-bold text-sm text-indigo-700 leading-tight line-clamp-2">{product.Name}</div>
                                          <div className="flex items-center gap-2">
                                             <span className="text-[10px] font-mono text-slate-400 bg-slate-50 px-1 rounded">{product.SKU}</span>
                                             <span className="text-slate-300 text-[10px]">•</span>
                                             <span className="text-[10px] font-bold text-slate-500">{product.Brand}</span>
                                          </div>
                                       </div>
                                    ) : (
                                       <div className="text-sm font-bold text-slate-400 italic">Auto-Assign (Lowest Price)</div>
                                    )}
                                 </div>
                              </div>

                              {/* Logic Toggle Bar */}
                              <div 
                                 onClick={() => setExpandedLogic(isExpanded ? null : spec.id)}
                                 className="bg-slate-50 border-t border-slate-100 px-5 py-3 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition-colors"
                              >
                                 <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Est. Qty:</span>
                                    <span className={`text-sm font-black ${product ? 'text-indigo-600' : 'text-slate-700'}`}>{estimatedQty} Units</span>
                                 </div>
                                 <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                    {isExpanded ? 'Hide Logic' : 'Show Logic'}
                                    {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                 </div>
                              </div>

                              {/* Expanded Logic Details */}
                              {isExpanded && (
                                 <div className="bg-slate-100/50 border-t border-slate-100 p-5 text-xs animate-in slide-in-from-top-2 duration-200">
                                    <div className="space-y-4">
                                       <div>
                                          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                                             <Info className="w-3 h-3" /> Requirement Source
                                          </div>
                                          <p className="text-slate-600 leading-relaxed font-medium">
                                             {REQUIREMENT_DESCRIPTIONS[spec.reqKey] || "Calculated based on room configuration."}
                                          </p>
                                       </div>
                                       
                                       <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
                                          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                                             <Calculator className="w-3 h-3" /> Math Formula
                                          </div>
                                          <div className="font-mono text-indigo-600 font-bold tracking-tight text-[11px] mb-1">
                                             {mathString}
                                          </div>
                                          <div className="text-[9px] text-slate-400 flex items-center gap-1">
                                             Where Capacity = <span className="font-bold text-slate-600">{capacity}</span> {spec.unit.toLowerCase()} per device
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              )}
                           </div>
                        );
                     })}
                  </div>
               </div>
            )})}
         </div>
      </div>

      <ProductSelectorModal 
         isOpen={!!modalConfig}
         onClose={() => setModalConfig(null)}
         specConfig={modalConfig}
         products={csvData}
         currentSku={settings.standardProducts?.[modalConfig?.specType || '']}
         onSelect={handleSelectProduct}
      />
    </div>
  );
};

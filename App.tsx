
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Upload, FileText, Download, AlertCircle, Loader2, Settings, Layout, Trash2, ChevronDown, Sliders, Sparkles, Plus, Save, FolderOpen, CheckCircle2, LayoutGrid, ClipboardList, Check } from 'lucide-react';
import { CsvProduct, AppStatus, InteractiveSection, SystemRequirements, Room, GlobalSettings, CalculationRules, InteractiveLineItem, RoomDefinition, ProjectFile, PropertyPreset } from './types';
import { DEFAULT_CSV_DATA, ROOM_DEFINITIONS, DEFAULT_PROPERTY_PRESETS } from './constants';
import { getRequirementsFromImage } from './services/geminiService';
import { updateEstimatePreservingSelections, recalculateTotals, exportToPDFFormat } from './utils/estimateCalculator';
import { aggregateSystemRequirements, createNewRoom, recalculateRoomValues, applyRoomTypeDefaults } from './utils/roomCalculations';
import { generatePDF } from './utils/pdfGenerator';
import { RoomConfigurator } from './components/RoomConfigurator';
import { LogicEditor } from './components/LogicEditor';
import { ProposalView } from './components/ProposalView';

const STORAGE_KEYS = {
  ROOMS: 'smarthome_rooms_v3',
  DEFS: 'smarthome_defs_v3',
  PRESETS: 'smarthome_presets_v3',
  SETTINGS: 'smarthome_settings_v3',
  RULES: 'smarthome_rules_v3',
  CSV: 'smarthome_csv_v3'
};

function App() {
  const loadStored = <T,>(key: string, fallback: T): T => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch (e) { return fallback; }
  };

  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [csvData, setCsvData] = useState<CsvProduct[]>(() => loadStored(STORAGE_KEYS.CSV, DEFAULT_CSV_DATA));
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [rooms, setRooms] = useState<Room[]>(() => loadStored(STORAGE_KEYS.ROOMS, []));
  const [interactiveSections, setInteractiveSections] = useState<InteractiveSection[] | null>(null);
  const [roomDefinitions, setRoomDefinitions] = useState<Record<string, RoomDefinition>>(() => loadStored(STORAGE_KEYS.DEFS, ROOM_DEFINITIONS));
  const [propertyPresets, setPropertyPresets] = useState<PropertyPreset[]>(() => loadStored(STORAGE_KEYS.PRESETS, DEFAULT_PROPERTY_PRESETS));
  const [activeTab, setActiveTab] = useState<'rooms' | 'proposal' | 'estimate' | 'logic'>('rooms');
  const [isAiPanelOpen, setIsAiPanelOpen] = useState<boolean>(false);

  const [globalSettings, setGlobalSettings] = useState<GlobalSettings>(() => loadStored(STORAGE_KEYS.SETTINGS, {
    useDaliGlobally: true,
    combineThermostats: true,
    defaultHvacType: 'fcu',
    pantryIsTechnical: true,
    preferredBrands: [],
    standardProducts: {},
    serviceFeePercentage: 20,
    includeDesignFee: false,
    designFeeAmount: 5000,
    clientName: '',
    projectLocation: '',
    officeAddress: '',
    projectScope: {
      lightingControl: true, lightingFixtures: true, climate: true,
      shading: true, audio: true, network: true, ui: true,
      sockets: true, infrastructure: true
    }
  }));

  const [rules, setRules] = useState<CalculationRules>(() => loadStored(STORAGE_KEYS.RULES, {
    safetyMargin: 20, maxKnxPerLine: 64, maxDaliPerChannel: 64,
    lightGroupAreaFactor: 15, sensorCoverageArea: 40,
    wifiCoverageArea: 80, cableLengthPerDevice: 15, socketDensity: 0.2
  }));

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence - save to localStorage on changes
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(rooms)); }, [rooms]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.DEFS, JSON.stringify(roomDefinitions)); }, [roomDefinitions]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.PRESETS, JSON.stringify(propertyPresets)); }, [propertyPresets]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(globalSettings)); }, [globalSettings]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(rules)); }, [rules]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CSV, JSON.stringify(csvData)); }, [csvData]);

  useEffect(() => {
    if (rooms.length > 0) {
      const agg = aggregateSystemRequirements(rooms);
      setInteractiveSections(prev => updateEstimatePreservingSelections(agg, csvData, globalSettings, rules, prev));
    }
  }, [rooms, csvData, globalSettings, rules]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAiAnalyze = async () => {
    if (!imagePreview) return;
    setStatus(AppStatus.PROCESSING);
    try {
      const reqs = await getRequirementsFromImage(imagePreview);
      const importedRoom = createNewRoom("ai-import", "AI Audited Layout", globalSettings, rules, roomDefinitions);
      importedRoom.area = 250; // Standard assumption
      
      importedRoom.functions.lighting.onOffRelays = reqs.lightingCircuits;
      importedRoom.functions.lighting.dimming.count = reqs.dimmableCircuits;
      importedRoom.functions.climate.zones = reqs.hvacZones;
      importedRoom.functions.curtains.curtainMotors.quantity = reqs.shutterMotors;
      importedRoom.functions.curtains.curtainMotors.enabled = reqs.shutterMotors > 0;
      importedRoom.functions.audioVideo.multiroom.zones = reqs.audioZones;
      importedRoom.functions.network.dataPoints = reqs.dataPoints;
      importedRoom.functions.panels.keypads.quantity = reqs.userInterfaces;
      importedRoom.functions.panels.wallTouchPanels.quantity = reqs.touchPanels;
      importedRoom.functions.panels.wallTouchPanels.enabled = reqs.touchPanels > 0;

      setRooms([recalculateRoomValues(importedRoom, globalSettings, rules, roomDefinitions)]);
      setStatus(AppStatus.COMPLETE);
      setIsAiPanelOpen(false);
      setActiveTab('proposal');
    } catch (err) {
      setStatus(AppStatus.ERROR);
    }
  };

  const currentEstimate = interactiveSections ? exportToPDFFormat(interactiveSections, globalSettings) : null;

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden text-slate-900">
      <header className="bg-white border-b border-slate-200 z-40 shrink-0 shadow-sm">
        <div className="px-3 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
               <span className="text-white font-black text-lg">W</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xs font-black text-slate-800 tracking-tight uppercase leading-none">Wonder Smart</h1>
              <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase">Estimator</span>
            </div>
          </div>
          
          <nav className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
             {[
               { id: 'rooms', icon: LayoutGrid, label: 'Rooms' },
               { id: 'proposal', icon: FileText, label: 'Proposal' },
               { id: 'estimate', icon: ClipboardList, label: 'Estimate' },
               { id: 'logic', icon: Sliders, label: 'Settings' },
             ].map(tab => (
               <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center px-2.5 py-1.5 rounded text-[10px] font-black uppercase tracking-wider transition-all ${activeTab === tab.id ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 <tab.icon className="w-3.5 h-3.5 mr-1.5" /> <span className="hidden sm:inline">{tab.label}</span>
               </button>
             ))}
          </nav>

          <div className="flex items-center space-x-2">
             <button 
                onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
                className={`flex items-center text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all ${isAiPanelOpen ? 'bg-orange-600 text-white shadow-md' : 'bg-white text-slate-700 border border-slate-200 shadow-sm'}`}
             >
                <Sparkles className="w-3.5 h-3.5 mr-1" /> <span className="hidden sm:inline">AI</span>
             </button>
             <button 
                onClick={() => currentEstimate && generatePDF(currentEstimate)}
                className="flex items-center px-2.5 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase rounded-lg hover:bg-slate-800 shadow-md active:scale-95"
             >
                <Download className="w-3.5 h-3.5 mr-1" /> <span className="hidden sm:inline">PDF</span>
             </button>
          </div>
        </div>
        
        {isAiPanelOpen && (
           <div className="bg-slate-100 border-b border-slate-200 px-4 py-4 animate-in slide-in-from-top-4 duration-300">
              <div className="flex gap-6 items-center max-w-4xl mx-auto">
                 <div className="flex-1">
                    <h3 className="text-sm font-black text-slate-800 mb-1 uppercase tracking-widest flex items-center gap-2">
                       <Layout className="w-4 h-4 text-orange-600" /> AI Scraper
                    </h3>
                    <p className="text-[10px] text-slate-600 mb-3 font-medium">Upload a screenshot to extract quantities automatically.</p>
                    <div className="flex gap-2">
                       <button onClick={() => fileInputRef.current?.click()} className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-700 hover:shadow-md transition-all">
                          {imageFile ? imageFile.name.slice(0, 20) : "Select File"}
                       </button>
                       <button 
                          onClick={handleAiAnalyze}
                          disabled={!imageFile || status === AppStatus.PROCESSING}
                          className="px-4 py-2 bg-orange-600 text-white rounded-lg text-xs font-black uppercase hover:bg-orange-700 disabled:opacity-50 shadow-md transition-all"
                       >
                          {status === AppStatus.PROCESSING ? <Loader2 className="w-3 h-3 animate-spin" /> : "Analyze"}
                       </button>
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                 </div>
                 {imagePreview && (
                   <div className="w-40 h-24 bg-white p-1.5 rounded-xl shadow-xl border-2 border-white overflow-hidden transform rotate-1">
                      <img src={imagePreview} className="w-full h-full object-cover rounded-lg" />
                   </div>
                 )}
              </div>
           </div>
        )}
      </header>

      <main className="flex-1 overflow-hidden relative">
        {activeTab === 'rooms' && (
           <RoomConfigurator 
              rooms={rooms} setRooms={setRooms} 
              addRoom={(t) => setRooms(prev => [...prev, recalculateRoomValues(applyRoomTypeDefaults(createNewRoom(Date.now().toString(), `New ${t}`, globalSettings, rules, roomDefinitions), globalSettings, t, roomDefinitions), globalSettings, rules, roomDefinitions)])}
              applyPropertyPreset={(id) => {
                 const p = propertyPresets.find(x => x.id === id);
                 if (p) p.rooms.forEach(r => { 
                   for(let i=0; i<r.count; i++) {
                     const newRoom = createNewRoom(Date.now()+Math.random().toString(), `New ${r.roomType}`, globalSettings, rules, roomDefinitions);
                     const typedRoom = applyRoomTypeDefaults(newRoom, globalSettings, r.roomType, roomDefinitions);
                     setRooms(prev => [...prev, recalculateRoomValues(typedRoom, globalSettings, rules, roomDefinitions)]);
                   }
                 });
              }}
              propertyPresets={propertyPresets}
              removeRoom={(id) => setRooms(prev => prev.filter(r => r.id !== id))}
              updateRoom={(id, u) => setRooms(prev => prev.map(r => r.id === id ? recalculateRoomValues({...r, ...u}, globalSettings, rules, roomDefinitions) : r))}
              settings={globalSettings} setSettings={setGlobalSettings}
              rules={rules} roomDefinitions={roomDefinitions} csvData={csvData}
           />
        )}
        {activeTab === 'proposal' && (
           <ProposalView rooms={rooms} settings={globalSettings} setSettings={setGlobalSettings} estimate={currentEstimate} />
        )}
        {activeTab === 'logic' && (
           <LogicEditor 
              rules={rules} 
              setRules={setRules} 
              roomDefinitions={roomDefinitions} 
              setRoomDefinitions={setRoomDefinitions} 
              propertyPresets={propertyPresets}
              setPropertyPresets={setPropertyPresets}
              preferredBrands={globalSettings.preferredBrands} 
              onClose={() => setActiveTab('rooms')} 
              csvData={csvData} 
              setCsvData={setCsvData} 
              onResetApp={() => window.location.reload()} 
           />
        )}
      </main>
    </div>
  );
}

export default App;

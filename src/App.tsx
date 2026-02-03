
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import Papa from 'papaparse';
import { Upload, FileText, Download, AlertCircle, Loader2, RefreshCcw, Code, Database, Eye, Settings, Layout, Trash2, ArrowRight, ChevronDown, ChevronUp, Sliders, RotateCcw, Info, Sparkles, Binary, Plus, FileSignature, Zap, Thermometer, Box, Music, Smartphone, Shield, Wifi, Power, Layers, Save, FolderOpen, CheckCircle2, LayoutGrid, ClipboardList, Check, PenTool, BookOpen } from 'lucide-react';
import { CsvProduct, AppStatus, InteractiveSection, SystemRequirements, Room, GlobalSettings, CalculationRules, InteractiveLineItem, RoomDefinition, ProjectFile, PropertyPreset, CategoryDefinition, Floor } from './types';
import { DEFAULT_CSV_DATA, ROOM_DEFINITIONS, DEFAULT_PROPERTY_PRESETS, DEFAULT_CATEGORY_DEFINITIONS } from './constants';
import { getRequirementsFromImage } from '../services/geminiService';
import { updateEstimatePreservingSelections, recalculateTotals, exportToPDFFormat, generateInteractiveEstimate } from './utils/estimateCalculator';
import { aggregateSystemRequirements, createNewRoom, recalculateRoomValues, applyRoomTypeDefaults } from './utils/roomCalculations';
import { generatePDF } from '../utils/pdfGenerator';
import { RoomConfigurator } from './components/RoomConfigurator';
import { LogicEditor } from './components/LogicEditor';
import { TechSpecs } from './components/TechSpecs';
import { SystemGuide } from './components/SystemGuide';
import { ProposalView } from './components/ProposalView';
import { FunctionItemPicker } from './components/FunctionItemPicker';

// Storage Keys
const STORAGE_KEYS = {
  ROOMS: 'smarthome_rooms_v3',
  FLOORS: 'smarthome_floors_v1',
  DEFS: 'smarthome_defs_v3',
  PRESETS: 'smarthome_presets_v3',
  SETTINGS: 'smarthome_settings_v3',
  RULES: 'smarthome_rules_v3',
  CSV: 'smarthome_csv_v3',
  CATEGORIES: 'smarthome_categories_v1'
};

const DEFAULT_FLOOR_NAME = 'Ground';

const createFloorId = (name: string, existingIds: Set<string>) => {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const base = `floor-${baseSlug || 'level'}`;
  let id = base;
  let index = 2;
  while (existingIds.has(id)) {
    id = `${base}-${index}`;
    index += 1;
  }
  existingIds.add(id);
  return id;
};

const buildFloorsFromNames = (names: string[]): Floor[] => {
  const existingIds = new Set<string>();
  const floors: Floor[] = [];
  names.forEach((name) => {
    const trimmed = String(name || '').trim();
    if (!trimmed) return;
    const id = createFloorId(trimmed, existingIds);
    floors.push({ id, name: trimmed, order: floors.length });
  });
  if (floors.length === 0) {
    floors.push({ id: 'floor-ground', name: DEFAULT_FLOOR_NAME, order: 0 });
  }
  return floors;
};

const normalizeFloorsAndRooms = (rooms: Room[], floors?: Floor[]) => {
  const safeRooms = Array.isArray(rooms) ? rooms : [];
  let normalizedFloors = Array.isArray(floors) ? floors.map((floor, index) => ({
    ...floor,
    order: Number.isFinite(floor.order) ? floor.order : index
  })) : [];

  if (normalizedFloors.length === 0) {
    const floorNames = safeRooms.map(room => room.floor).filter(Boolean);
    normalizedFloors = buildFloorsFromNames(floorNames);
  }

  const floorsById = new Map(normalizedFloors.map(floor => [floor.id, floor]));
  const floorsByName = new Map(normalizedFloors.map(floor => [floor.name.toLowerCase(), floor]));
  const fallbackFloorId = normalizedFloors[0]?.id;

  const normalizedRooms = safeRooms.map(room => {
    const current = String(room.floor || '');
    if (current && floorsById.has(current)) {
      return room;
    }
    const byName = current ? floorsByName.get(current.toLowerCase()) : undefined;
    if (byName) {
      return { ...room, floor: byName.id };
    }
    return fallbackFloorId ? { ...room, floor: fallbackFloorId } : room;
  });

  return { rooms: normalizedRooms, floors: normalizedFloors };
};

const getPrimaryFloorId = (floors: Floor[]) => {
  if (!floors || floors.length === 0) return undefined;
  const sorted = [...floors].sort((a, b) => a.order - b.order);
  return sorted[0]?.id;
};

// Helper to get system icons
const getSystemIcon = (id: string) => {
  switch(id) {
    case 'lighting': return <Zap className="w-4 h-4 text-amber-500" />;
    case 'shading': return <Box className="w-4 h-4 text-indigo-500" />;
    case 'hvac': return <Thermometer className="w-4 h-4 text-blue-500" />;
    case 'audio': return <Music className="w-4 h-4 text-rose-500" />;
    case 'ui': return <Smartphone className="w-4 h-4 text-purple-500" />;
    case 'sensors': return <Shield className="w-4 h-4 text-red-500" />;
    case 'infra': return <Layers className="w-4 h-4 text-blue-400" />;
    case 'network': return <Wifi className="w-4 h-4 text-emerald-500" />;
    case 'electrical': return <Power className="w-4 h-4 text-slate-500" />;
    default: return <Settings className="w-4 h-4 text-slate-400" />;
  }
};

type SectionSummaryItem = { label: string; value: number };

const getSectionSummaryItems = (sectionId: string, requirements: SystemRequirements | null): SectionSummaryItem[] => {
  if (!requirements) return [];
  switch (sectionId) {
    case 'lighting':
      return [
        { label: 'DALI', value: requirements.daliFixtures },
        { label: 'On/Off', value: requirements.relayCircuits },
        { label: 'Dimmers', value: requirements.dimmingCircuits }
      ];
    case 'shading':
      return [{ label: 'Motors', value: requirements.shutterMotors }];
    case 'hvac':
      return [
        { label: 'FCU', value: requirements.fcuCount },
        { label: 'Valve', value: requirements.valveCount },
        { label: 'Thermostats', value: requirements.thermostatCount }
      ];
    case 'ui':
      return [
        { label: 'Keypads', value: requirements.userInterfaces },
        { label: 'Touch', value: requirements.touchPanels },
        { label: 'Thermostats', value: requirements.thermostatCount }
      ];
    case 'audio':
      return [
        { label: 'Zones', value: requirements.audioZones },
        { label: 'Ceiling', value: requirements.speakers },
        { label: 'Wall', value: requirements.wallSpeakers },
        { label: 'Standing', value: requirements.standingSpeakers }
      ];
    case 'sensors':
      return [
        { label: 'Presence', value: requirements.presenceSensors },
        { label: 'Security', value: requirements.securityPoints },
        { label: 'Storage', value: requirements.videoStorage }
      ];
    case 'network':
      return [
        { label: 'Wi-Fi', value: requirements.wifiPoints },
        { label: 'Data', value: requirements.dataPoints }
      ];
    case 'electrical':
      return [
        { label: 'Sockets', value: requirements.sockets },
        { label: 'Switches', value: requirements.switches }
      ];
    default:
      return [];
  }
};

const formatSectionSummary = (sectionId: string, requirements: SystemRequirements | null): string => {
  const items = getSectionSummaryItems(sectionId, requirements)
    .filter(item => item.value > 0)
    .map(item => `${item.label}: ${item.value}`);
  return items.length > 0 ? items.join(' • ') : '';
};

const EstimateItemRow: React.FC<{ 
  item: InteractiveLineItem, 
  sectionId: string,
  preferredBrands: string[],
  handleProductChange: (sId: string, iId: string, sku: string) => void,
  handleQuantityChange: (sId: string, iId: string, qty: number) => void,
  handleDeleteItem?: (sId: string, iId: string) => void
}> = ({ 
  item, 
  sectionId, 
  preferredBrands,
  handleProductChange, 
  handleQuantityChange,
  handleDeleteItem
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const { preferred, others } = useMemo(() => {
    const isPref = (brand: string) => {
       if (!preferredBrands || preferredBrands.length === 0) return false;
       return preferredBrands.some(pb => pb.trim().toLowerCase() === brand.trim().toLowerCase());
    };
    return {
      preferred: item.compatibleProducts.filter(p => isPref(p.Brand)),
      others: item.compatibleProducts.filter(p => !isPref(p.Brand))
    };
  }, [item.compatibleProducts, preferredBrands]);

  return (
    <div className={`px-4 py-3.5 hover:bg-blue-50/20 transition-colors bg-white border-b border-slate-50 last:border-0 ${item.metadata?.isManual ? 'border-l-4 border-l-emerald-500' : ''}`}>
      <div className="flex gap-5 items-center">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-black text-blue-700 bg-blue-100 px-2 py-0.5 rounded uppercase tracking-wider">{item.requirementLabel}</span>
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className={`p-1 rounded-full transition-colors ${isExpanded ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'}`}
              title="Show Calculation Details"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
            {item.metadata?.isManual && (
              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 uppercase">
                Custom Manual Addition
              </span>
            )}
          </div>
          <div className="relative group max-w-xl">
            <select 
              className="w-full text-sm border-slate-200 rounded-lg focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 py-2.5 pl-3 pr-10 font-medium text-slate-800 bg-white border transition-all cursor-pointer appearance-none shadow-sm"
              value={item.selectedProduct.SKU}
              onChange={(e) => handleProductChange(sectionId, item.id, e.target.value)}
            >
              {preferred.length > 0 && (
                <optgroup label="Preferred System Brands">
                  {preferred.map(p => (
                    <option key={p.SKU} value={p.SKU}>
                      {String(p.Brand)} • {String(p.Name)}
                    </option>
                  ))}
                </optgroup>
              )}
              {others.length > 0 && (
                <optgroup label={preferred.length > 0 ? "Alternative Options" : "Available Products"}>
                  {others.map(p => (
                    <option key={p.SKU} value={p.SKU}>
                      {String(p.Brand)} • {String(p.Name)}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 font-medium italic truncate">{item.selectedProduct.Description}</p>
        </div>
        
        <div className="flex items-center gap-8 shrink-0">
          <div className="flex flex-col items-center gap-1">
            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Quantity</label>
            <div className="flex items-center gap-1.5">
              {item.qty !== item.calculatedQty && !item.metadata?.isManual && (
                <button
                  onClick={() => handleQuantityChange(sectionId, item.id, item.calculatedQty)}
                  className="p-1 text-slate-400 hover:text-amber-600 transition-colors"
                  title={`Reset to calculated: ${item.calculatedQty}`}
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
              <input 
                type="number" 
                className={`w-14 py-1.5 text-sm font-bold text-center rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm ${
                  item.qty !== item.calculatedQty && !item.metadata?.isManual
                    ? 'bg-amber-50 border-amber-300 text-amber-900 border'
                    : 'bg-white border border-slate-200 text-slate-800'
                }`}
                value={item.qty}
                onChange={(e) => handleQuantityChange(sectionId, item.id, parseInt(e.target.value) || 0)}
              />
            </div>
          </div>
          <div className="w-28 text-right">
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Line Subtotal</div>
            <div className="text-sm font-black text-slate-800 tabular-nums">
              {(item.qty * (parseFloat(String(item.selectedProduct["Retail Price AED"])) || 0)).toLocaleString()} <span className="text-[10px] text-slate-400 font-bold ml-1">AED</span>
            </div>
          </div>
          {handleDeleteItem && item.metadata?.isManual && (
            <button onClick={() => handleDeleteItem(sectionId, item.id)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      {isExpanded && item.metadata && (
        <div className="mt-3 p-4 bg-slate-50 rounded-xl border border-slate-200 shadow-inner animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-2 gap-8">
            {item.metadata.formula && (
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 tracking-wide">Automatic Calculation Logic</div>
                <div className="text-xs font-mono bg-white border border-slate-200 p-3 rounded-lg text-slate-700 shadow-sm leading-relaxed">
                  {item.metadata.formula}
                </div>
              </div>
            )}
            {item.metadata.filtering && (
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 tracking-wide">Product Filtering Rules</div>
                <div className="text-xs text-slate-600 leading-relaxed font-medium bg-white border border-slate-200 p-3 rounded-lg shadow-sm">
                  {item.metadata.filtering}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

function App() {
  type UndoSnapshot = {
    rooms: Room[];
    floors: Floor[];
    globalSettings: GlobalSettings;
    rules: CalculationRules;
    roomDefinitions: Record<string, RoomDefinition>;
    propertyPresets: PropertyPreset[];
    categoryDefinitions: CategoryDefinition[];
    csvData: CsvProduct[];
  };

  const loadStored = <T,>(key: string, fallback: T): T => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch (e) {
      console.warn(`Failed to hydrate ${key}`, e);
      return fallback;
    }
  };

  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [csvData, setCsvData] = useState<CsvProduct[]>(() => loadStored(STORAGE_KEYS.CSV, DEFAULT_CSV_DATA));
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [requirements, setRequirements] = useState<SystemRequirements | null>(null);
  const storedRooms = loadStored<Room[]>(STORAGE_KEYS.ROOMS, []);
  const storedFloors = loadStored<Floor[]>(STORAGE_KEYS.FLOORS, []);
  const normalized = normalizeFloorsAndRooms(storedRooms, storedFloors);
  const [rooms, setRooms] = useState<Room[]>(normalized.rooms);
  const [floors, setFloors] = useState<Floor[]>(normalized.floors);
  const [interactiveSections, setInteractiveSections] = useState<InteractiveSection[] | null>(null);
  
  const [roomDefinitions, setRoomDefinitions] = useState<Record<string, RoomDefinition>>(() => loadStored(STORAGE_KEYS.DEFS, ROOM_DEFINITIONS));
  const [propertyPresets, setPropertyPresets] = useState<PropertyPreset[]>(() => loadStored(STORAGE_KEYS.PRESETS, DEFAULT_PROPERTY_PRESETS));
  const [categoryDefinitions, setCategoryDefinitions] = useState<CategoryDefinition[]>(() => loadStored(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORY_DEFINITIONS));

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
      lightingControl: true,
      lightingFixtures: true,
      climate: true,
      shading: true,
      audio: true,
      network: true,
      security: true,
      ui: true,
      sockets: true,
      infrastructure: true
    }
  }));

  const [rules, setRules] = useState<CalculationRules>(() => loadStored(STORAGE_KEYS.RULES, {
    safetyMargin: 20,
    maxKnxPerLine: 64,
    maxDaliPerChannel: 64,
    lightGroupAreaFactor: 15,
    sensorCoverageArea: 40,
    wifiCoverageArea: 80,
    cableLengthPerDevice: 15,
    socketDensity: 0.2
  }));

  // Navigation State
  const [activeTab, setActiveTab] = useState<'rooms' | 'proposal' | 'estimate' | 'logic'>('rooms');
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isAiPanelOpen, setIsAiPanelOpen] = useState<boolean>(false);
  
  // Catalog Picker State
  const [catalogPickerSection, setCatalogPickerSection] = useState<{ id: string, title: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectInputRef = useRef<HTMLInputElement>(null);
  const undoStackRef = useRef<UndoSnapshot[]>([]);
  const redoStackRef = useRef<UndoSnapshot[]>([]);

  const cloneValue = useCallback(<T,>(value: T): T => {
    if (typeof structuredClone === 'function') {
      return structuredClone(value);
    }
    return JSON.parse(JSON.stringify(value)) as T;
  }, []);

  const createSnapshot = useCallback((): UndoSnapshot => ({
    rooms: cloneValue(rooms),
    floors: cloneValue(floors),
    globalSettings: cloneValue(globalSettings),
    rules: cloneValue(rules),
    roomDefinitions: cloneValue(roomDefinitions),
    propertyPresets: cloneValue(propertyPresets),
    categoryDefinitions: cloneValue(categoryDefinitions),
    csvData: cloneValue(csvData)
  }), [rooms, floors, globalSettings, rules, roomDefinitions, propertyPresets, categoryDefinitions, csvData, cloneValue]);

  const recordSnapshot = useCallback(() => {
    const snapshot = createSnapshot();
    undoStackRef.current.push(snapshot);
    if (undoStackRef.current.length > 50) {
      undoStackRef.current.shift();
    }
    redoStackRef.current = [];
  }, [createSnapshot]);

  const applySnapshot = useCallback((snapshot: UndoSnapshot) => {
    setRooms(cloneValue(snapshot.rooms));
    setFloors(cloneValue(snapshot.floors));
    setGlobalSettings(cloneValue(snapshot.globalSettings));
    setRules(cloneValue(snapshot.rules));
    setRoomDefinitions(cloneValue(snapshot.roomDefinitions));
    setPropertyPresets(cloneValue(snapshot.propertyPresets));
    setCategoryDefinitions(cloneValue(snapshot.categoryDefinitions));
    setCsvData(cloneValue(snapshot.csvData));
  }, [cloneValue]);

  const handleUndo = useCallback(() => {
    const snapshot = undoStackRef.current.pop();
    if (!snapshot) return;
    redoStackRef.current.push(createSnapshot());
    applySnapshot(snapshot);
  }, [applySnapshot, createSnapshot]);

  const isEditableTarget = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable) return true;
    const tagName = target.tagName;
    return tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT';
  };

  const setRoomsWithHistory: React.Dispatch<React.SetStateAction<Room[]>> = useCallback((next) => {
    recordSnapshot();
    setRooms(next);
  }, [recordSnapshot]);

  const setFloorsWithHistory: React.Dispatch<React.SetStateAction<Floor[]>> = useCallback((next) => {
    recordSnapshot();
    setFloors(next);
  }, [recordSnapshot]);

  const setGlobalSettingsWithHistory: React.Dispatch<React.SetStateAction<GlobalSettings>> = useCallback((next) => {
    recordSnapshot();
    setGlobalSettings(next);
  }, [recordSnapshot]);

  const setRulesWithHistory: React.Dispatch<React.SetStateAction<CalculationRules>> = useCallback((next) => {
    recordSnapshot();
    setRules(next);
  }, [recordSnapshot]);

  const setRoomDefinitionsWithHistory: React.Dispatch<React.SetStateAction<Record<string, RoomDefinition>>> = useCallback((next) => {
    recordSnapshot();
    setRoomDefinitions(next);
  }, [recordSnapshot]);

  const setPropertyPresetsWithHistory: React.Dispatch<React.SetStateAction<PropertyPreset[]>> = useCallback((next) => {
    recordSnapshot();
    setPropertyPresets(next);
  }, [recordSnapshot]);

  const setCategoryDefinitionsWithHistory: React.Dispatch<React.SetStateAction<CategoryDefinition[]>> = useCallback((next) => {
    recordSnapshot();
    setCategoryDefinitions(next);
  }, [recordSnapshot]);

  const setCsvDataWithHistory: React.Dispatch<React.SetStateAction<CsvProduct[]>> = useCallback((next) => {
    recordSnapshot();
    setCsvData(next);
  }, [recordSnapshot]);

  // Persistence
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(rooms)); }, [rooms]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.FLOORS, JSON.stringify(floors)); }, [floors]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.DEFS, JSON.stringify(roomDefinitions)); }, [roomDefinitions]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.PRESETS, JSON.stringify(propertyPresets)); }, [propertyPresets]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(globalSettings)); }, [globalSettings]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(rules)); }, [rules]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CSV, JSON.stringify(csvData)); }, [csvData]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categoryDefinitions)); }, [categoryDefinitions]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        handleUndo();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo]);

  const availableBrands = useMemo(() => {
    const brands = new Set<string>();
    if (Array.isArray(csvData)) {
      csvData.forEach(p => {
        if (p.Brand && typeof p.Brand === 'string' && p.Brand.trim() !== '') {
          brands.add(p.Brand.trim());
        }
      });
    }
    return Array.from(brands).sort();
  }, [csvData]);

  const toggleBrand = (brand: string) => {
    const current = globalSettings.preferredBrands || [];
    const updated = current.includes(brand) ? current.filter(b => b !== brand) : [...current, brand];
    setGlobalSettingsWithHistory(prev => ({ ...prev, preferredBrands: updated }));
  };

  useEffect(() => {
    if (rooms.length === 0) {
      const initialRoom = createNewRoom(Date.now().toString(), "Primary Living Area", globalSettings, rules, roomDefinitions);
      const primaryFloorId = getPrimaryFloorId(floors);
      const roomWithFloor = primaryFloorId ? { ...initialRoom, floor: primaryFloorId } : initialRoom;
      setRooms([recalculateRoomValues(roomWithFloor, globalSettings, rules, roomDefinitions)]);
    }
  }, []);

  // Global recalculation effect
  useEffect(() => {
    setRooms(prevRooms => prevRooms.map(room => recalculateRoomValues(room, globalSettings, rules, roomDefinitions)));
  }, [rules, globalSettings, roomDefinitions]);

  useEffect(() => {
    if (rooms.length > 0) {
      const agg = aggregateSystemRequirements(rooms);
      setRequirements(agg);
      setInteractiveSections(prevSections => 
        updateEstimatePreservingSelections(agg, csvData, globalSettings, rules, prevSections)
      );
    } else {
      setRequirements(null);
      setInteractiveSections(null);
    }
  }, [rooms, csvData, globalSettings, rules]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setStatus(AppStatus.IDLE);
    }
  };

  const handleAiAnalyze = async () => {
    if (!imagePreview) {
      setErrorMsg("Please upload a floorplan screenshot first.");
      return;
    }
    setStatus(AppStatus.PROCESSING);
    setErrorMsg("");
    try {
      const reqs = await getRequirementsFromImage(imagePreview);
      const importedRoom = createNewRoom("ai-import", "Imported via AI Layout", globalSettings, rules, roomDefinitions);
      const primaryFloorId = getPrimaryFloorId(floors);
      if (primaryFloorId) {
        importedRoom.floor = primaryFloorId;
      }
      importedRoom.area = 150; 
      
      importedRoom.functions.lighting.enabled = reqs.lightingCircuits > 0;
      const relayCount = Math.max(0, reqs.lightingCircuits - reqs.dimmableCircuits);
      importedRoom.functions.lighting.onOffLighting = relayCount > 0;
      importedRoom.functions.lighting.onOffRelays = relayCount || 1;
      
      importedRoom.functions.lighting.daliLighting = reqs.dimmableCircuits > 0;
      importedRoom.functions.lighting.daliBallasts = reqs.dimmableCircuits * 4;
      
      importedRoom.functions.climate.zones = reqs.hvacZones;
      importedRoom.functions.climate.enabled = reqs.hvacZones > 0;
      importedRoom.functions.curtains.curtainMotors.quantity = reqs.shutterMotors;
      importedRoom.functions.curtains.curtainMotors.enabled = reqs.shutterMotors > 0;
      importedRoom.functions.curtains.enabled = reqs.shutterMotors > 0;
      importedRoom.functions.audioVideo.multiroom.zones = reqs.audioZones;
      importedRoom.functions.audioVideo.enabled = reqs.audioZones > 0;
      importedRoom.functions.network.dataPoints = reqs.dataPoints;
      importedRoom.functions.network.enabled = reqs.dataPoints > 0;
      importedRoom.functions.panels.keypads.quantity = reqs.userInterfaces;
      importedRoom.functions.panels.wallTouchPanels.quantity = reqs.touchPanels;
      importedRoom.functions.panels.wallTouchPanels.enabled = reqs.touchPanels > 0;
      importedRoom.functions.panels.enabled = (reqs.userInterfaces + reqs.touchPanels) > 0;

      setRoomsWithHistory([recalculateRoomValues(importedRoom, globalSettings, rules, roomDefinitions)]);
      setStatus(AppStatus.COMPLETE);
      setIsAiPanelOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred during analysis.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleUpdateRoom = (id: string, updates: Partial<Room>) => {
    setRoomsWithHistory(prev => prev.map(r => {
      if (r.id !== id) return r;
      const updatedRoom = { ...r, ...updates };
      return recalculateRoomValues(updatedRoom, globalSettings, rules, roomDefinitions);
    }));
  };

  const handleProductChange = (sectionId: string, itemId: string, newSku: string) => {
    if (!interactiveSections) return;
    const newSections = interactiveSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      const newItems = sec.items.map(item => {
        if (item.id !== itemId) return item;
        const newProduct = item.compatibleProducts.find(p => p.SKU === newSku);
        if (!newProduct) return item;
        
        const capacity = parseInt(String(newProduct.Channels || newProduct.DaliMaxAddresses || newProduct.Capacity || 1));
        const newCalculatedQty = Math.ceil(item.requiredCapacityTotal / Math.max(1, capacity));
        return { 
            ...item, 
            selectedProduct: newProduct, 
            calculatedQty: newCalculatedQty,
            qty: item.metadata?.isManual ? item.qty : newCalculatedQty,
            metadata: item.metadata ? {
              ...item.metadata,
              formula: item.metadata.isManual ? 'Fixed Manual Requirement' : `Qty = ceil(${item.requiredCapacityTotal} unit required / ${capacity} per device capacity (Manual Product Override))`
            } : undefined
        };
      });
      return { ...sec, items: newItems };
    });
    setInteractiveSections(newSections);
  };

  const handleQuantityChange = (sectionId: string, itemId: string, newQty: number) => {
    if (!interactiveSections || newQty < 0) return;
    const newSections = interactiveSections.map(sec => {
       if (sec.id !== sectionId) return sec;
       const newItems = sec.items.map(item => {
         if (item.id !== itemId) return item;
         return { ...item, qty: newQty };
       });
       return { ...sec, items: newItems };
    });
    setInteractiveSections(newSections);
  };

  const handleAddManualItem = (sectionId: string) => {
    if (!interactiveSections) return;
    const newSections = interactiveSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      const newItem: InteractiveLineItem = {
        id: `manual-${Date.now()}`,
        sectionId,
        requirementLabel: 'Manual Custom Item',
        requiredCapacityTotal: 1,
        selectedProduct: csvData[0],
        compatibleProducts: csvData,
        qty: 1,
        calculatedQty: 1,
        metadata: {
          formula: 'Manual Item (Bypasses Automatic Rules)',
          filtering: 'Complete database search enabled',
          isManual: true
        }
      };
      return { ...sec, items: [...sec.items, newItem] };
    });
    setInteractiveSections(newSections);
  };

  const handleDeleteItem = (sectionId: string, itemId: string) => {
    if (!interactiveSections) return;
    const newSections = interactiveSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      return { ...sec, items: sec.items.filter(i => i.id !== itemId) };
    });
    setInteractiveSections(newSections);
  };

  const handleAddCatalogItems = (newItems: InteractiveLineItem[]) => {
    if (!interactiveSections || newItems.length === 0) return;
    
    const sectionId = newItems[0].sectionId;
    const newSections = interactiveSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      return { ...sec, items: [...sec.items, ...newItems] };
    });
    
    // If the section doesn't exist yet, create it
    if (!newSections.find(s => s.id === sectionId)) {
      newSections.push({
        id: sectionId,
        title: catalogPickerSection?.title || 'Custom Items',
        items: newItems
      });
    }
    
    setInteractiveSections(newSections);
  };

  const handleAddRoom = (roomType: string, floorId?: string) => {
    const existingCount = rooms.filter(room => room.type === roomType).length;
    const roomName = existingCount === 0 ? roomType : `${roomType} ${existingCount + 1}`;
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const rawRoom = createNewRoom(id, roomName, globalSettings, rules, roomDefinitions);
    const templatedRoom = applyRoomTypeDefaults(rawRoom, globalSettings, roomType, roomDefinitions);
    const finalRoom = recalculateRoomValues(templatedRoom, globalSettings, rules, roomDefinitions);
    const roomWithCategoriesOff = {
      ...finalRoom,
      functions: {
        ...finalRoom.functions,
        lighting: { ...finalRoom.functions.lighting, enabled: false },
        climate: { ...finalRoom.functions.climate, enabled: false },
        curtains: { ...finalRoom.functions.curtains, enabled: false },
        audioVideo: { ...finalRoom.functions.audioVideo, enabled: false },
        security: { ...finalRoom.functions.security, enabled: false },
        panels: { ...finalRoom.functions.panels, enabled: false },
        network: { ...finalRoom.functions.network, enabled: false },
        electrical: { ...finalRoom.functions.electrical, enabled: false },
        specialFunction: { ...finalRoom.functions.specialFunction, enabled: false }
      }
    };
    const primaryFloorId = getPrimaryFloorId(floors);
    const resolvedFloorId = floorId || primaryFloorId;
    const roomWithFloor = resolvedFloorId ? { ...roomWithCategoriesOff, floor: resolvedFloorId } : roomWithCategoriesOff;
    setRoomsWithHistory(prev => [...prev, roomWithFloor]);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = propertyPresets.find(p => p.id === presetId);
    if (!preset) return;

    const newRooms: Room[] = [];
    const primaryFloorId = getPrimaryFloorId(floors);
    preset.rooms.forEach((r, idx) => {
      for (let k = 0; k < r.count; k++) {
         const existingCount = rooms.filter(room => room.type === r.roomType).length
           + newRooms.filter(room => room.type === r.roomType).length;
         const roomName = existingCount === 0 ? r.roomType : `${r.roomType} ${existingCount + 1}`;
         const id = `${Date.now()}-${idx}-${k}-${Math.random().toString(36).substr(2, 9)}`;
         const rawRoom = createNewRoom(id, roomName, globalSettings, rules, roomDefinitions);
         const templatedRoom = applyRoomTypeDefaults(rawRoom, globalSettings, r.roomType, roomDefinitions);
         const finalRoom = recalculateRoomValues(templatedRoom, globalSettings, rules, roomDefinitions);
         const roomWithCategoriesOff = {
           ...finalRoom,
           functions: {
             ...finalRoom.functions,
             lighting: { ...finalRoom.functions.lighting, enabled: false },
             climate: { ...finalRoom.functions.climate, enabled: false },
             curtains: { ...finalRoom.functions.curtains, enabled: false },
             audioVideo: { ...finalRoom.functions.audioVideo, enabled: false },
             security: { ...finalRoom.functions.security, enabled: false },
             panels: { ...finalRoom.functions.panels, enabled: false },
             network: { ...finalRoom.functions.network, enabled: false },
             electrical: { ...finalRoom.functions.electrical, enabled: false },
             specialFunction: { ...finalRoom.functions.specialFunction, enabled: false }
           }
         };
         newRooms.push(primaryFloorId ? { ...roomWithCategoriesOff, floor: primaryFloorId } : roomWithCategoriesOff);
      }
    });
    
    setRoomsWithHistory(prev => [...prev, ...newRooms]);
  };

  const saveProject = () => {
    const projectData: ProjectFile = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      rooms,
      floors,
      globalSettings,
      rules,
      roomDefinitions,
      propertyPresets,
      csvData
    };

    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smart-home-project-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const projectData = JSON.parse(event.target?.result as string) as ProjectFile;
          if (!projectData.rooms || !projectData.globalSettings) throw new Error("File format mismatch.");
          const normalizedProject = normalizeFloorsAndRooms(projectData.rooms, projectData.floors);
          recordSnapshot();
          setRooms(normalizedProject.rooms);
          setFloors(normalizedProject.floors);
          setGlobalSettings(projectData.globalSettings);
          setRules(projectData.rules);
          setRoomDefinitions(projectData.roomDefinitions);
          if (projectData.propertyPresets) setPropertyPresets(projectData.propertyPresets);
          setCsvData(projectData.csvData);
          setStatus(AppStatus.COMPLETE);
        } catch (err) {
          alert("Error importing project: Unsupported or corrupt file.");
        }
      };
      reader.readAsText(file);
    }
  };

  const handleAppReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  const totals = interactiveSections ? recalculateTotals(interactiveSections, globalSettings) : { equipmentTotal: 0, serviceFee: 0, designFee: 0, subTotal: 0, taxTotal: 0, total: 0 };
  const currentEstimate = interactiveSections ? exportToPDFFormat(interactiveSections, globalSettings) : null;

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden text-slate-900">
      <header className="bg-white border-b border-slate-200 z-40 shrink-0 shadow-sm relative">
        <div className="px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-4 shrink-0 lg:w-48">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/20">
               <span className="text-white font-black text-xl">W</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-black text-slate-800 tracking-tight uppercase leading-none">Smart Home</h1>
              <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Estimator AI</span>
            </div>
          </div>
          
          {/* Main Navigation Tabs */}
          <div className="flex-1 flex justify-center min-w-0">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto no-scrollbar max-w-full">
               <button 
                  onClick={() => setActiveTab('rooms')}
                  className={`flex items-center px-3 sm:px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap ${activeTab === 'rooms' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 <LayoutGrid className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">Plan </span>Rooms
               </button>
               <div className="w-px bg-slate-200 mx-1"></div>
               <button 
                  onClick={() => setActiveTab('proposal')}
                  className={`flex items-center px-3 sm:px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap ${activeTab === 'proposal' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 <FileText className="w-4 h-4 mr-2" /> Proposal
               </button>
               <div className="w-px bg-slate-200 mx-1"></div>
               <button 
                  onClick={() => setActiveTab('estimate')}
                  className={`flex items-center px-3 sm:px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap ${activeTab === 'estimate' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 <ClipboardList className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">Build </span>Estimate
               </button>
               <div className="w-px bg-slate-200 mx-1"></div>
               <button 
                  onClick={() => setActiveTab('logic')}
                  className={`flex items-center px-3 sm:px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap ${activeTab === 'logic' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
               >
                 <Sliders className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">Settings</span>
               </button>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 shrink-0 lg:w-48">
             <div className="flex items-center gap-1">
                <button onClick={saveProject} title="Save Project" className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-all">
                  <Save className="w-5 h-5" />
                </button>
                <button onClick={() => projectInputRef.current?.click()} title="Open Project" className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-all">
                  <FolderOpen className="w-5 h-5" />
                </button>
                <input type="file" ref={projectInputRef} onChange={openProject} accept=".json" className="hidden" />
             </div>

             <div className="w-px h-8 bg-slate-200 mx-1 hidden sm:block" />

             <button 
                onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
                className={`flex items-center text-xs font-bold px-3 py-2 rounded-lg border transition-all hidden md:flex ${isAiPanelOpen ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'}`}
                title="AI Layout Scan"
             >
                <Layout className="w-4 h-4 md:mr-2" /> <span className="hidden lg:inline">AI Scan</span>
             </button>

             <button 
                onClick={() => currentEstimate && generatePDF(currentEstimate)}
                disabled={!interactiveSections || status === AppStatus.PROCESSING}
                className="flex items-center px-4 py-2 bg-slate-900 text-white text-xs font-black uppercase tracking-wider rounded-lg hover:bg-slate-800 disabled:opacity-50 shadow-lg shadow-slate-900/20 transition-all active:scale-95 whitespace-nowrap"
                title="Export PDF"
             >
                {status === AppStatus.PROCESSING ? <Loader2 className="w-4 h-4 animate-spin md:mr-2" /> : <Download className="w-4 h-4 md:mr-2" />}
                <span className="hidden md:inline">PDF</span>
             </button>
          </div>
        </div>
        
        {isAiPanelOpen && (
           <div className="bg-slate-100 border-b border-slate-200 px-6 py-6 animate-in slide-in-from-top-4 duration-300 relative z-50">
              <div className="flex gap-10 items-center max-w-5xl mx-auto">
                 <div className="flex-1">
                    <h3 className="text-sm font-black text-slate-800 mb-2 uppercase tracking-widest flex items-center gap-2">
                       <Sparkles className="w-5 h-5 text-indigo-500" /> Architectural Layout Scanner
                    </h3>
                    <p className="text-xs text-slate-600 mb-5 leading-relaxed font-medium">Upload a floorplan or site dashboard screenshot. Our vision engine will identify rooms, calculate floor areas, and suggest appropriate system quantities automatically.</p>
                    <div className="flex gap-3">
                       <button onClick={() => fileInputRef.current?.click()} className="flex items-center px-5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-700 hover:border-blue-500 hover:shadow-md transition-all">
                          <Upload className="w-4 h-4 mr-2.5 text-slate-400" /> 
                          {imageFile ? imageFile.name : "Select Site Image"}
                       </button>
                       <button 
                          onClick={handleAiAnalyze}
                          disabled={!imageFile || status === AppStatus.PROCESSING}
                          className="px-7 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 shadow-lg shadow-indigo-600/20 transition-all"
                       >
                          Analyze Plan
                       </button>
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                 </div>
                 {imagePreview && (
                   <div className="w-48 h-28 bg-white p-1.5 rounded-2xl shadow-xl border-4 border-white overflow-hidden ring-1 ring-slate-200 transform rotate-1">
                      <img src={imagePreview} className="w-full h-full object-cover rounded-xl" />
                   </div>
                 )}
              </div>
           </div>
        )}
      </header>

      <div className="flex-1 overflow-hidden relative">
        {/* VIEW 1: ROOM CONFIGURATOR */}
        {activeTab === 'rooms' && (
           <div className="h-full overflow-y-auto">
              <RoomConfigurator 
                 rooms={rooms} 
                 setRooms={setRoomsWithHistory} 
                 addRoom={handleAddRoom}
                 applyPropertyPreset={handleApplyPreset}
                 propertyPresets={propertyPresets}
                 removeRoom={(id) => setRoomsWithHistory(prev => prev.filter(r => r.id !== id))}
                 updateRoom={handleUpdateRoom}
                 floors={floors}
                 setFloors={setFloorsWithHistory}
                 settings={globalSettings}
                 setSettings={setGlobalSettingsWithHistory}
                 rules={rules}
                 roomDefinitions={roomDefinitions}
                 csvData={csvData}
                 categoryDefinitions={categoryDefinitions}
              />
           </div>
        )}

        {/* VIEW 2: PROPOSAL */}
        {activeTab === 'proposal' && (
           <ProposalView 
              rooms={rooms}
              floors={floors}
              settings={globalSettings}
              setSettings={setGlobalSettingsWithHistory}
              estimate={currentEstimate}
           />
        )}

        {/* VIEW 3: ESTIMATE / BOM */}
        {activeTab === 'estimate' && (
           <div className="h-full flex flex-col bg-slate-50/50">
               {/* Preferred Brands Selection Bar */}
               <div className="px-8 py-4 bg-white border-b border-slate-200 shrink-0 shadow-sm z-20">
                  <div className="max-w-5xl mx-auto">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                         <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600"><CheckCircle2 className="w-4 h-4" /></div>
                         <div className="text-slate-800 font-black text-[10px] uppercase tracking-widest">Preferred System Brands</div>
                      </div>
                      <button onClick={() => setGlobalSettingsWithHistory(p => ({ ...p, preferredBrands: [] }))} className="text-[10px] font-black text-slate-400 hover:text-red-500 transition-colors uppercase tracking-tighter">Reset Selection</button>
                    </div>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                      {availableBrands.map(brand => {
                        const isSelected = globalSettings.preferredBrands.includes(brand);
                        return (
                          <button
                            key={brand}
                            onClick={() => toggleBrand(brand)}
                            className={`shrink-0 px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all ${isSelected ? 'bg-slate-800 border-slate-800 text-white shadow-md transform scale-105' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5" />}
                            {brand}
                          </button>
                        )
                      })}
                    </div>
                  </div>
               </div>

               <div className="flex-1 overflow-y-auto p-6 lg:p-10">
                  <div className="max-w-5xl mx-auto space-y-6">
                     {(!interactiveSections || interactiveSections.length === 0) ? (
                        (() => {
                           // Determine if estimate is empty due to scope filters or no room config
                           const hasRooms = rooms.length > 0;
                           const hasAnyFunctions = hasRooms && rooms.some(r => 
                              r.functions.lighting.enabled || 
                              r.functions.climate.enabled || 
                              r.functions.curtains.enabled || 
                              r.functions.panels.enabled || 
                              r.functions.security.enabled || 
                              r.functions.audioVideo.enabled || 
                              r.functions.network.enabled || 
                              r.functions.electrical.enabled
                           );
                           const hasRequirements = requirements && (
                              requirements.daliFixtures > 0 ||
                              requirements.relayCircuits > 0 ||
                              requirements.dimmingCircuits > 0 ||
                              requirements.shutterMotors > 0 ||
                              requirements.hvacZones > 0 ||
                              requirements.audioZones > 0 ||
                              requirements.presenceSensors > 0 ||
                             requirements.securityPoints > 0 ||
                              requirements.userInterfaces > 0 ||
                              requirements.touchPanels > 0 ||
                              requirements.wifiPoints > 0 ||
                              requirements.dataPoints > 0 ||
                              requirements.sockets > 0
                           );
                           // Check if ALL scope settings are disabled
                           const allScopeDisabled = 
                              !globalSettings.projectScope.lightingControl &&
                              !globalSettings.projectScope.climate &&
                              !globalSettings.projectScope.shading &&
                             !globalSettings.projectScope.security &&
                              !globalSettings.projectScope.ui &&
                              !globalSettings.projectScope.audio &&
                              !globalSettings.projectScope.network &&
                              !globalSettings.projectScope.sockets &&
                              !globalSettings.projectScope.infrastructure;
                           
                           // Check if some scope is filtering items
                           const someScopeDisabled = hasRequirements && (
                              !globalSettings.projectScope.lightingControl ||
                              !globalSettings.projectScope.climate ||
                              !globalSettings.projectScope.shading ||
                             !globalSettings.projectScope.security ||
                              !globalSettings.projectScope.ui ||
                              !globalSettings.projectScope.audio ||
                              !globalSettings.projectScope.network ||
                              !globalSettings.projectScope.sockets ||
                              !globalSettings.projectScope.infrastructure
                           );
                           
                           // Determine the specific issue
                           const isScopeIssue = (hasAnyFunctions || hasRequirements) && (allScopeDisabled || someScopeDisabled);
                           const isNoRooms = !hasRooms;
                           const isNoFunctions = hasRooms && !hasAnyFunctions;
                           const isNoQuantities = hasAnyFunctions && !hasRequirements;
                           
                           let title = 'Project Scope Empty';
                           let message = 'No system components were identified based on your current room configuration and project settings.';
                           let buttonText = 'Go to Plan Rooms';
                           let isAmber = false;

                           if (allScopeDisabled) {
                              return (
                                 <div className="flex flex-col items-center justify-center py-28 animate-in fade-in zoom-in duration-500 text-center">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">Scope Disabled</div>
                                    <p className="text-slate-500 max-w-md mx-auto text-sm font-medium">
                                      All scope categories are off. Estimate is empty but still valid.
                                    </p>
                                 </div>
                              );
                           } else if (isScopeIssue && hasRequirements) {
                              title = 'Scope Settings Filter Active';
                              message = 'Your rooms have configured functions, but some Project Scope toggles are disabled, filtering out equipment from the estimate. Enable the required system categories to see line items.';
                              buttonText = 'Configure Project Scope';
                              isAmber = true;
                           } else if (isNoRooms) {
                              title = 'No Rooms Configured';
                              message = 'Add rooms to your project and configure their smart home functions to generate an equipment estimate.';
                           } else if (isNoFunctions) {
                              title = 'No Functions Enabled';
                              message = 'Your rooms exist but have no smart home functions enabled. Open a room and enable lighting, climate, or other systems.';
                           } else if (isNoQuantities) {
                              title = 'No Equipment Quantities';
                              message = 'Functions are enabled but all quantities are zero. Open a room and add specific items like DALI fixtures, switches, or sensors.';
                           }
                           
                           return (
                              <div className="flex flex-col items-center justify-center py-32 animate-in fade-in zoom-in duration-500 text-center">
                                 <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 border shadow-inner ${isAmber ? 'bg-amber-50 border-amber-200' : 'bg-slate-100 border-slate-200'}`}>
                                    <AlertCircle className={`w-10 h-10 ${isAmber ? 'text-amber-400' : 'text-slate-300'}`} />
                                 </div>
                                 <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest">{title}</h3>
                                 <p className="text-slate-500 max-w-md mx-auto mt-2 text-sm font-medium">{message}</p>
                                 <button 
                                    onClick={() => setActiveTab('rooms')} 
                                    className={`mt-8 px-6 py-2.5 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg transition-all active:scale-95 ${isAmber ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'}`}
                                 >
                                    {buttonText}
                                 </button>
                              </div>
                           );
                        })()
                     ) : (
                        interactiveSections.map((section) => {
                           const summaryText = formatSectionSummary(section.id, requirements);
                           return (
                           <div key={section.id} className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden ring-1 ring-slate-200/5 transition-all hover:shadow-lg">
                              <div className="bg-slate-50/80 px-5 py-3.5 border-b border-slate-100 flex justify-between items-center">
                                 <div className="flex flex-col gap-1">
                                   <div className="flex items-center gap-3">
                                     {getSystemIcon(section.id)}
                                     <h4 className="font-black text-slate-800 text-[11px] uppercase tracking-widest leading-none">{section.title}</h4>
                                   </div>
                                   {summaryText && (
                                     <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                       {summaryText}
                                     </div>
                                   )}
                                 </div>
                                 <span className="text-[10px] font-black text-slate-400 bg-white border border-slate-200 px-2 py-1 rounded-lg shadow-sm">{section.items.length} Positions</span>
                              </div>
                              <div className="bg-white">
                                 {section.items.map((item) => (
                                    <EstimateItemRow key={item.id} item={item} sectionId={section.id} preferredBrands={globalSettings.preferredBrands} handleProductChange={handleProductChange} handleQuantityChange={handleQuantityChange} handleDeleteItem={handleDeleteItem} />
                                 ))}
                                 <div className="p-4 bg-slate-50/50 flex justify-center gap-3 border-t border-slate-50">
                                    <button 
                                       onClick={() => setCatalogPickerSection({ id: section.id, title: section.title })} 
                                       className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-black text-[10px] uppercase tracking-widest shadow-md shadow-blue-600/20"
                                    >
                                       <Plus className="w-4 h-4" /> Add from Catalog
                                    </button>
                                    <button 
                                       onClick={() => handleAddManualItem(section.id)} 
                                       className="flex items-center gap-2 px-4 py-2 border border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-blue-400 hover:text-blue-600 hover:bg-white transition-all font-black text-[10px] uppercase tracking-widest shadow-sm"
                                    >
                                       <Plus className="w-4 h-4" /> Add Custom Item
                                    </button>
                                 </div>
                              </div>
                           </div>
                         );
                        })
                     )}
                  </div>
               </div>

               <div className="bg-white border-t border-slate-200 px-10 py-6 shrink-0 shadow-[0_-8px_30px_-10px_rgba(0,0,0,0.1)] z-30">
                  <div className="max-w-5xl mx-auto flex justify-between items-end">
                     <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-5 text-[10px] text-slate-500 font-black uppercase tracking-widest">
                           <div className="flex items-center gap-3 border border-slate-200 px-4 py-2 rounded-xl bg-white min-w-[160px] shadow-sm">Implementation Fee<input type="number" className="w-12 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[11px] font-black text-slate-800 text-center focus:outline-none focus:border-blue-500" value={globalSettings.serviceFeePercentage} onChange={(e) => setGlobalSettingsWithHistory(prev => ({ ...prev, serviceFeePercentage: parseInt(e.target.value) || 0 }))} />%</div>
                           <label className="flex items-center gap-3 cursor-pointer group bg-white border border-slate-200 px-4 py-2 rounded-xl transition-all hover:border-indigo-300 shadow-sm"><div className={`w-8 h-4.5 rounded-full transition-colors relative ${globalSettings.includeDesignFee ? 'bg-indigo-600' : 'bg-slate-300'}`}><input type="checkbox" className="hidden" checked={globalSettings.includeDesignFee} onChange={(e) => setGlobalSettingsWithHistory(prev => ({ ...prev, includeDesignFee: e.target.checked }))} /><div className={`absolute top-0.5 w-3.5 h-3.5 bg-white rounded-full transition-all shadow-sm ${globalSettings.includeDesignFee ? 'left-4' : 'left-0.5'}`} /></div>Engineering Documentation</label>
                           {globalSettings.includeDesignFee && <div className="flex items-center bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-2 text-indigo-700 animate-in zoom-in-95 shadow-sm"><input type="number" className="w-20 bg-white border border-indigo-200 rounded px-2 py-1 text-[11px] font-black text-center focus:outline-none focus:ring-1 focus:ring-indigo-500" value={globalSettings.designFeeAmount} onChange={(e) => setGlobalSettingsWithHistory(prev => ({ ...prev, designFeeAmount: parseInt(e.target.value) || 0 }))} /><span className="ml-1.5">AED</span></div>}
                        </div>
                     </div>
                     <div className="flex items-center gap-14">
                        <div className="text-right">
                           <div className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1.5">Net Subtotal</div>
                           <div className="text-lg font-bold text-slate-500 tabular-nums">{totals.subTotal.toLocaleString(undefined, {minimumFractionDigits: 2})} <span className="text-[11px] text-slate-400">AED</span></div>
                        </div>
                        <div className="text-right">
                           <div className="text-[10px] text-blue-600 font-black uppercase tracking-[0.2em] mb-1.5">Grand Total Amount</div>
                           <div className="text-4xl font-black text-slate-900 tabular-nums tracking-tighter leading-none">{totals.total.toLocaleString(undefined, {minimumFractionDigits: 2})} <span className="text-sm font-bold text-slate-400">AED</span></div>
                        </div>
                     </div>
                  </div>
               </div>
           </div>
        )}

        {/* VIEW 4: LOGIC EDITOR */}
        {activeTab === 'logic' && (
           <div className="h-full flex flex-col">
              <div className="flex-1 overflow-hidden">
                 <LogicEditor 
                    rules={rules} 
                    setRules={setRulesWithHistory} 
                    roomDefinitions={roomDefinitions}
                    setRoomDefinitions={setRoomDefinitionsWithHistory}
                    preferredBrands={globalSettings.preferredBrands}
                    propertyPresets={propertyPresets}
                    setPropertyPresets={setPropertyPresetsWithHistory}
                    onClose={() => setActiveTab('estimate')}
                    csvData={csvData}
                    setCsvData={setCsvDataWithHistory} 
                    onResetApp={handleAppReset}
                    categoryDefinitions={categoryDefinitions}
                    setCategoryDefinitions={setCategoryDefinitionsWithHistory}
                 />
              </div>
           </div>
        )}
      </div>

      {/* Catalog Item Picker Modal */}
      {catalogPickerSection && (
        <FunctionItemPicker
          sectionId={catalogPickerSection.id}
          sectionTitle={catalogPickerSection.title}
          isOpen={true}
          onClose={() => setCatalogPickerSection(null)}
          onAddItems={handleAddCatalogItems}
          existingItems={interactiveSections?.find(s => s.id === catalogPickerSection.id)?.items || []}
          preferredBrands={globalSettings.preferredBrands}
        />
      )}
    </div>
  );
}

export default App;

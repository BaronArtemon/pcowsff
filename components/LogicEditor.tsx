
import React, { useRef, useState, useMemo } from 'react';
import Papa from 'papaparse';
import { CalculationRules, CsvProduct, RoomDefinition, PropertyPreset } from '../types';
import { DEFAULT_CSV_DATA } from '../constants';
import { Sliders, ShieldAlert, Database, Upload, Search, ChevronLeft, ChevronRight, Settings2, Trash2, Plus, Layout, Home, X, Star, Wifi, Thermometer, Box, Check, RotateCcw } from 'lucide-react';

interface Props {
  rules: CalculationRules;
  setRules: React.Dispatch<React.SetStateAction<CalculationRules>>;
  roomDefinitions: Record<string, RoomDefinition>;
  setRoomDefinitions: React.Dispatch<React.SetStateAction<Record<string, RoomDefinition>>>;
  propertyPresets?: PropertyPreset[];
  setPropertyPresets?: React.Dispatch<React.SetStateAction<PropertyPreset[]>>;
  preferredBrands: string[];
  onClose: () => void;
  csvData: CsvProduct[];
  setCsvData: React.Dispatch<React.SetStateAction<CsvProduct[]>>;
  onResetApp: () => void;
}

export const LogicEditor: React.FC<Props> = ({ 
  rules, 
  setRules, 
  roomDefinitions, 
  setRoomDefinitions, 
  propertyPresets,
  setPropertyPresets,
  preferredBrands, 
  onClose, 
  csvData, 
  setCsvData,
  onResetApp
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 15;

  // Inline Add States
  const [isAddingTemplate, setIsAddingTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [isAddingPreset, setIsAddingPreset] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  
  // Reset Confirmation State
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      Papa.parse(e.target.files[0], {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const mappedData: CsvProduct[] = results.data.map((row: any) => ({
            ...row,
            "Retail Price AED": parseFloat(String(row["Retail Price AED"]).replace(/,/g, '')) || 0,
            Channels: parseInt(row.Channels) || 0,
            Current_mA: parseInt(row.Current_mA) || 0,
            DaliMaxAddresses: parseInt(row.DaliMaxAddresses) || 0
          }));
          setCsvData(mappedData);
        }
      });
    }
  };

  const filteredProducts = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const matches = csvData.filter(p => 
      String(p.Name || '').toLowerCase().includes(lowerSearch) || 
      String(p.SKU || '').toLowerCase().includes(lowerSearch) ||
      String(p.Brand || '').toLowerCase().includes(lowerSearch)
    );

    return matches.sort((a, b) => {
      const isPref = (brand: string) => {
         if (!preferredBrands || preferredBrands.length === 0) return false;
         return preferredBrands.some(pb => pb.trim().toLowerCase() === brand.trim().toLowerCase());
      };
      const prefA = isPref(a.Brand) ? 1 : 0;
      const prefB = isPref(b.Brand) ? 1 : 0;

      if (prefA !== prefB) {
        return prefB - prefA;
      }

      const brandA = String(a.Brand || '');
      const brandB = String(b.Brand || '');
      if (brandA !== brandB) return brandA.localeCompare(brandB);
      
      return String(a.SKU || '').localeCompare(String(b.SKU || ''));
    });
  }, [csvData, searchTerm, preferredBrands]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const currentProducts = filteredProducts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const updateRoomDef = (type: string, updates: Partial<RoomDefinition>) => {
    setRoomDefinitions(prev => {
        // Handle deep updates for nested objects like wifi
        const current = prev[type];
        if (!current) return prev;
        
        let merged = { ...current, ...updates };
        
        if (updates.wifi && current.wifi) {
            merged.wifi = { ...current.wifi, ...updates.wifi };
        }

        return { ...prev, [type]: merged };
    });
  };

  const handleConfirmAddTemplate = () => {
    if (newTemplateName && !roomDefinitions[newTemplateName]) {
      setRoomDefinitions(prev => ({
        ...prev,
        [newTemplateName]: {
          default_functions: ["Lighting", "Electrical"],
          dali_density: 0.5,
          wifi: { access_points: 0 },
          climate_zone: true,
          socket_density: 0.2
        }
      }));
      setIsAddingTemplate(false);
      setNewTemplateName("");
    } else if (roomDefinitions[newTemplateName]) {
      alert("A template with this name already exists.");
    }
  };

  const handleRemoveRoomType = (type: string) => {
    if (confirm(`Are you sure you want to delete the "${type}" template?`)) {
      const { [type]: removed, ...rest } = roomDefinitions;
      setRoomDefinitions(rest);
    }
  };

  const toggleRoomFunction = (type: string, func: string) => {
    const current = roomDefinitions[type].default_functions;
    const updated = current.includes(func) 
        ? current.filter(f => f !== func)
        : [...current, func];
    updateRoomDef(type, { default_functions: updated });
  };

  // Preset Management
  const handleConfirmAddPreset = () => {
    if (!setPropertyPresets) return;
    if (newPresetName) {
      setPropertyPresets(prev => [...prev, {
        id: `custom-${Date.now()}`,
        name: newPresetName,
        rooms: [{ roomType: "Living Room", count: 1 }]
      }]);
      setIsAddingPreset(false);
      setNewPresetName("");
    }
  };

  const handleDeletePreset = (id: string) => {
    if (!setPropertyPresets) return;
    if (confirm("Delete this property preset?")) {
      setPropertyPresets(prev => prev.filter(p => p.id !== id));
    }
  };

  const updatePresetName = (id: string, newName: string) => {
    if (!setPropertyPresets) return;
    setPropertyPresets(prev => prev.map(p => p.id === id ? { ...p, name: newName } : p));
  };

  const updatePresetRoom = (presetId: string, roomIndex: number, field: 'roomType' | 'count', value: string | number) => {
    if (!setPropertyPresets) return;
    setPropertyPresets(prev => prev.map(p => {
        if (p.id !== presetId) return p;
        const newRooms = [...p.rooms];
        newRooms[roomIndex] = { ...newRooms[roomIndex], [field]: value };
        return { ...p, rooms: newRooms };
    }));
  };

  const addRoomToPreset = (presetId: string) => {
    if (!setPropertyPresets) return;
    setPropertyPresets(prev => prev.map(p => {
        if (p.id !== presetId) return p;
        return { ...p, rooms: [...p.rooms, { roomType: "Bedroom", count: 1 }] };
    }));
  };

  const removeRoomFromPreset = (presetId: string, roomIndex: number) => {
    if (!setPropertyPresets) return;
    setPropertyPresets(prev => prev.map(p => {
        if (p.id !== presetId) return p;
        return { ...p, rooms: p.rooms.filter((_, i) => i !== roomIndex) };
    }));
  };

  const handleResetClick = () => {
    if (confirmReset) {
      onResetApp();
    } else {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3000);
    }
  };

  return (
    <div className="h-full bg-slate-50 p-4 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Sliders className="w-5 h-5" />
             </div>
             <div>
               <h2 className="text-lg font-black text-slate-800 tracking-tight">System Logic & Parameters</h2>
               <p className="text-[10px] text-slate-500 font-medium">Fine-tune calculation algorithms and manage product catalog</p>
             </div>
          </div>
          <button onClick={onClose} className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all shadow-sm flex items-center gap-1">
            <ChevronLeft className="w-3 h-3" /> Exit
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-1 space-y-3">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
               <div className="flex items-center gap-2 mb-3 text-slate-800 font-black text-[10px] uppercase tracking-widest border-b border-slate-100 pb-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                  Calc Rules
               </div>
               <div className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">Safety %</label>
                    <input 
                      type="number" value={rules.safetyMargin}
                      onChange={(e) => setRules(prev => ({ ...prev, safetyMargin: parseInt(e.target.value) }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                     <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">KNX/Line</label>
                        <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs font-bold text-slate-800" value={rules.maxKnxPerLine} onChange={(e)=>setRules(p=>({...p, maxKnxPerLine: parseInt(e.target.value)}))} />
                     </div>
                     <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">DALI/Ch</label>
                        <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs font-bold text-slate-800" value={rules.maxDaliPerChannel} onChange={(e)=>setRules(p=>({...p, maxDaliPerChannel: parseInt(e.target.value)}))} />
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 text-white shadow-lg">
               <h3 className="text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-1.5">
                 <Settings2 className="w-3 h-3 text-blue-400" /> System State
               </h3>
               <div className="space-y-2">
                 <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">Products</span>
                    <span className="font-bold">{csvData.length}</span>
                 </div>
                 <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">Templates</span>
                    <span className="font-bold">{Object.keys(roomDefinitions).length}</span>
                 </div>
                 <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">Presets</span>
                    <span className="font-bold">{propertyPresets?.length || 0}</span>
                 </div>
               </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            {/* Room Definitions Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
               <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-slate-800 font-black text-xs uppercase tracking-widest">
                      <Layout className="w-4 h-4 text-blue-500" />
                      Room Type Templates
                  </div>
                  {isAddingTemplate ? (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                      <input 
                        autoFocus
                        type="text" 
                        placeholder="Template Name"
                        value={newTemplateName}
                        onChange={(e) => setNewTemplateName(e.target.value)}
                        className="px-2 py-1.5 border border-blue-300 rounded text-[11px] font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <button onClick={handleConfirmAddTemplate} className="p-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setIsAddingTemplate(false)} className="p-1.5 bg-slate-100 text-slate-500 rounded hover:bg-slate-200 transition-colors"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setIsAddingTemplate(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-blue-700 transition-all shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  )}
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {(Object.entries(roomDefinitions) as [string, RoomDefinition][]).map(([type, def]) => (
                    <div key={type} className="border border-slate-100 rounded-xl p-3 bg-slate-50/30 hover:bg-white hover:border-blue-200 transition-all group">
                       <div className="flex justify-between items-start mb-2">
                          <h4 className="font-black text-slate-800 text-[11px] uppercase">{type}</h4>
                          <button onClick={() => handleRemoveRoomType(type)} className="p-1 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                             <Trash2 className="w-3 h-3" />
                          </button>
                       </div>
                       
                       <div className="space-y-3">
                          <div className="grid grid-cols-3 gap-2">
                             <div>
                                <label className="text-[8px] font-black text-slate-400 uppercase flex items-center gap-1"><Layout className="w-2.5 h-2.5" /> DALI</label>
                                <input 
                                  type="number" step="0.1"
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[11px] font-bold"
                                  value={def.dali_density}
                                  onChange={(e) => updateRoomDef(type, { dali_density: parseFloat(e.target.value) || 0 })}
                                />
                             </div>
                             <div>
                                <label className="text-[8px] font-black text-slate-400 uppercase flex items-center gap-1"><Box className="w-2.5 h-2.5" /> Sockets</label>
                                <input 
                                  type="number" step="0.1"
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[11px] font-bold"
                                  value={def.socket_density}
                                  onChange={(e) => updateRoomDef(type, { socket_density: parseFloat(e.target.value) || 0 })}
                                />
                             </div>
                             <div>
                                <label className="text-[8px] font-black text-slate-400 uppercase flex items-center gap-1"><Thermometer className="w-2.5 h-2.5" /> Climate</label>
                                <select 
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[11px] font-bold"
                                  value={String(def.climate_zone)}
                                  onChange={(e) => updateRoomDef(type, { climate_zone: e.target.value === 'true' ? true : e.target.value === 'false' ? false : 'conditional' })}
                                >
                                   <option value="true">Always</option>
                                   <option value="false">Never</option>
                                   <option value="conditional">Cond.</option>
                                </select>
                             </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                             <div>
                                <label className="text-[8px] font-black text-slate-400 uppercase flex items-center gap-1"><Wifi className="w-2.5 h-2.5" /> Wi-Fi Min APs</label>
                                <input 
                                  type="number"
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[11px] font-bold"
                                  value={def.wifi?.access_points || 0}
                                  onChange={(e) => updateRoomDef(type, { wifi: { ...def.wifi, access_points: parseInt(e.target.value) || 0 } })}
                                />
                             </div>
                             <div>
                                <label className="text-[8px] font-black text-slate-400 uppercase flex items-center gap-1"><Wifi className="w-2.5 h-2.5" /> AP Area (m²)</label>
                                <input 
                                  type="number"
                                  placeholder="e.g. 20"
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[11px] font-bold"
                                  value={def.wifi?.area_threshold || 0}
                                  onChange={(e) => updateRoomDef(type, { wifi: { ...def.wifi, area_threshold: parseInt(e.target.value) || 0 } })}
                                />
                             </div>
                          </div>

                          <div>
                             <label className="text-[8px] font-black text-slate-400 uppercase mb-1 block">Functions</label>
                             <div className="flex flex-wrap gap-1">
                                {["Lighting", "Climate", "Curtains", "AV", "Network", "Security", "Electrical"].map(f => (
                                  <button 
                                    key={f}
                                    onClick={() => toggleRoomFunction(type, f)}
                                    className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase transition-all ${def.default_functions.includes(f) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                                  >
                                    {f.slice(0, 4)}
                                  </button>
                                ))}
                             </div>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            {/* Property Presets Section */}
            {propertyPresets && setPropertyPresets && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                 <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-slate-800 font-black text-xs uppercase tracking-widest">
                        <Home className="w-4 h-4 text-emerald-500" />
                        Property Presets
                    </div>
                    {isAddingPreset ? (
                      <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                        <input 
                          autoFocus
                          type="text" 
                          placeholder="Preset Name"
                          value={newPresetName}
                          onChange={(e) => setNewPresetName(e.target.value)}
                          className="px-2 py-1.5 border border-emerald-300 rounded text-[11px] font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                        <button onClick={handleConfirmAddPreset} className="p-1.5 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors"><Check className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setIsAddingPreset(false)} className="p-1.5 bg-slate-100 text-slate-500 rounded hover:bg-slate-200 transition-colors"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setIsAddingPreset(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-emerald-700 transition-all shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    )}
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {propertyPresets.map(preset => (
                      <div key={preset.id} className="border border-slate-100 rounded-xl p-3 bg-slate-50/30 hover:bg-white hover:border-emerald-200 transition-all group relative">
                         <div className="flex justify-between items-center mb-2 gap-2">
                            <input 
                               value={preset.name}
                               onChange={(e) => updatePresetName(preset.id, e.target.value)}
                               className="font-black text-slate-800 text-[11px] uppercase bg-transparent border-b border-transparent hover:border-slate-300 focus:border-emerald-500 focus:outline-none w-full"
                            />
                            <button onClick={() => handleDeletePreset(preset.id)} className="p-1 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 shrink-0">
                               <Trash2 className="w-3 h-3" />
                            </button>
                         </div>
                         <div className="space-y-1">
                            {preset.rooms.map((r, i) => (
                               <div key={i} className="flex justify-between items-center gap-2 text-[11px] border-b border-slate-100 pb-1 last:border-0">
                                  <select 
                                    className="bg-transparent font-medium text-slate-600 w-full outline-none text-[11px]"
                                    value={r.roomType}
                                    onChange={(e) => updatePresetRoom(preset.id, i, 'roomType', e.target.value)}
                                  >
                                     {Object.keys(roomDefinitions).map(type => (
                                        <option key={type} value={type}>{type}</option>
                                     ))}
                                  </select>
                                  <div className="flex items-center gap-1">
                                     <input 
                                        type="number"
                                        min={1}
                                        className="w-8 text-right font-bold bg-white border border-slate-200 rounded px-1 text-[11px]"
                                        value={r.count}
                                        onChange={(e) => updatePresetRoom(preset.id, i, 'count', parseInt(e.target.value) || 1)}
                                     />
                                     <button onClick={() => removeRoomFromPreset(preset.id, i)} className="text-slate-300 hover:text-red-500 p-0.5"><X className="w-2.5 h-2.5" /></button>
                                  </div>
                               </div>
                            ))}
                            <button onClick={() => addRoomToPreset(preset.id)} className="w-full py-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 rounded hover:bg-emerald-100 transition-colors uppercase tracking-wider flex items-center justify-center gap-1">
                               <Plus className="w-2.5 h-2.5" /> Add Room
                            </button>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
               <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 text-slate-800 font-black text-xs uppercase tracking-widest">
                      <Database className="w-4 h-4 text-indigo-500" />
                      Product Database
                  </div>
                  <div className="flex gap-2">
                       <button onClick={() => fileInputRef.current?.click()} className="flex items-center px-2.5 py-1.5 bg-indigo-50 text-indigo-700 rounded text-[10px] font-bold uppercase tracking-wider border border-indigo-100 hover:bg-indigo-100 transition-all">
                          <Upload className="w-3 h-3 mr-1" /> CSV
                       </button>
                       <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv" className="hidden" />
                       <button onClick={() => setCsvData(DEFAULT_CSV_DATA)} className="px-2.5 py-1.5 bg-white border border-slate-200 rounded text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-all">Reset</button>
                  </div>
               </div>
               
               <div className="space-y-3">
                  <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      type="text" placeholder="Search by SKU, Name or Brand..." 
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all"
                      value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                    <div className="overflow-x-auto max-h-[400px]">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-[#FBFCFD] border-b border-slate-100 text-[9px] text-slate-400 font-black uppercase tracking-widest sticky top-0">
                          <tr>
                            <th className="px-3 py-2">SKU / Brand</th>
                            <th className="px-3 py-2">Product</th>
                            <th className="px-3 py-2 text-right">Price</th>
                            <th className="px-3 py-2 text-center">Type</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {currentProducts.map((product) => {
                             const isFav = preferredBrands.some(pb => pb.trim().toLowerCase() === String(product.Brand || '').trim().toLowerCase());
                             return (
                               <tr key={product.ID} className={`hover:bg-blue-50/20 transition-colors group ${isFav ? 'bg-amber-50/30' : ''}`}>
                                 <td className="px-3 py-2">
                                   <div className="flex items-center gap-1">
                                     {isFav && <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />}
                                     <div className="text-[10px] font-black text-slate-800">{String(product.SKU).slice(0, 20)}</div>
                                   </div>
                                   <div className="text-[9px] font-bold text-slate-400">{String(product.Brand)}</div>
                                 </td>
                                 <td className="px-3 py-2">
                                   <div className="font-bold text-slate-700 text-[10px] truncate max-w-[180px]">{String(product.Name)}</div>
                                 </td>
                                 <td className="px-3 py-2 font-black text-slate-900 tabular-nums text-[10px] text-right">
                                   {parseFloat(String(product["Retail Price AED"])).toLocaleString()}
                                 </td>
                                 <td className="px-3 py-2 text-center">
                                   <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${product.Protocol?.includes('KNX') ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-500'}`}>
                                     {String(product.Protocol || 'N/A').slice(0, 5)}
                                   </span>
                                 </td>
                               </tr>
                             );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {totalPages > 1 && (
                      <div className="bg-[#FBFCFD] border-t border-slate-100 px-3 py-2 flex justify-between items-center">
                         <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 bg-white border border-slate-200 rounded disabled:opacity-30 hover:bg-slate-50 transition-all"><ChevronLeft className="w-3 h-3" /></button>
                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{currentPage}/{totalPages}</span>
                         <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 bg-white border border-slate-200 rounded disabled:opacity-30 hover:bg-slate-50 transition-all"><ChevronRight className="w-3 h-3" /></button>
                      </div>
                    )}
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Reset All Storage Button at the bottom of the page */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex justify-center pb-4">
             <button 
                onClick={handleResetClick} 
                className={`flex items-center gap-1.5 px-4 py-1.5 border rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${confirmReset ? 'bg-red-600 border-red-600 text-white hover:bg-red-700' : 'border-red-200 text-red-600 hover:bg-red-50'}`}
             >
                <RotateCcw className="w-3 h-3" /> 
                {confirmReset ? "Click Again to Confirm" : "Reset Storage"}
             </button>
        </div>
      </div>
    </div>
  );
};

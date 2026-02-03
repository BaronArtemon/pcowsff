
import React, { useRef, useState, useMemo } from 'react';
import Papa from 'papaparse';
import { CalculationRules, CsvProduct, RoomDefinition, PropertyPreset, CategoryDefinition, FunctionItemDef, ProjectScope } from '../types';
import { DEFAULT_CSV_DATA, DEFAULT_CATEGORY_DEFINITIONS } from '../constants';
import { Sliders, ShieldAlert, Cpu, Lightbulb, Wifi, Eye, Database, Upload, RefreshCcw, Search, Edit2, X, Save, ChevronLeft, ChevronRight, Check, Star, Layout, Plus, Trash2, Settings2, Home, Layers, ChevronDown, ChevronUp, Zap, Thermometer, Box, Music, Smartphone, Shield, Plug, Cog } from 'lucide-react';

// Available icons for category/item selection
const AVAILABLE_ICONS = ['Zap', 'Thermometer', 'Box', 'Wifi', 'Music', 'Smartphone', 'Shield', 'Plug', 'Cog', 'Star', 'Eye', 'Settings', 'Layout', 'Layers', 'Home'];
const AVAILABLE_COLORS = ['amber', 'blue', 'indigo', 'rose', 'red', 'emerald', 'purple', 'slate', 'cyan'];
const SCOPE_KEYS: (keyof ProjectScope)[] = ['lightingControl', 'lightingFixtures', 'climate', 'shading', 'audio', 'network', 'ui', 'sockets', 'infrastructure'];

interface Props {
  rules: CalculationRules;
  setRules: React.Dispatch<React.SetStateAction<CalculationRules>>;
  roomDefinitions: Record<string, RoomDefinition>;
  setRoomDefinitions: React.Dispatch<React.SetStateAction<Record<string, RoomDefinition>>>;
  preferredBrands: string[];
  propertyPresets: PropertyPreset[];
  setPropertyPresets: React.Dispatch<React.SetStateAction<PropertyPreset[]>>;
  onClose: () => void;
  csvData: CsvProduct[];
  setCsvData: React.Dispatch<React.SetStateAction<CsvProduct[]>>;
  onResetApp: () => void;
  categoryDefinitions: CategoryDefinition[];
  setCategoryDefinitions: React.Dispatch<React.SetStateAction<CategoryDefinition[]>>;
}

export const LogicEditor: React.FC<Props> = ({ rules, setRules, roomDefinitions, setRoomDefinitions, preferredBrands, propertyPresets, setPropertyPresets, onClose, csvData, setCsvData, onResetApp, categoryDefinitions, setCategoryDefinitions }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 15;

  // Property Preset Editor State
  const [isAddingPreset, setIsAddingPreset] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");

  // Category Editor State
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingItemKey, setEditingItemKey] = useState<string | null>(null);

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
    setRoomDefinitions(prev => ({
      ...prev,
      [type]: { ...prev[type], ...updates }
    }));
  };

  const handleAddRoomType = () => {
    const name = prompt("Enter new room type name:");
    if (name && !roomDefinitions[name]) {
      setRoomDefinitions(prev => ({
        ...prev,
        [name]: {
          default_functions: ["Lighting", "Electrical"],
          dali_density: 0.5,
          wifi: { access_points: 0 },
          climate_zone: true,
          socket_density: 0.2
        }
      }));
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

  // Property Preset Management Functions
  const handleConfirmAddPreset = () => {
    if (newPresetName) {
      setPropertyPresets(prev => [...prev, {
        id: `custom-${Date.now()}`,
        name: newPresetName,
        rooms: [{ roomType: Object.keys(roomDefinitions)[0] || "Living Room", count: 1 }]
      }]);
      setIsAddingPreset(false);
      setNewPresetName("");
    }
  };

  const handleDeletePreset = (id: string) => {
    if (confirm("Delete this property preset?")) {
      setPropertyPresets(prev => prev.filter(p => p.id !== id));
    }
  };

  const updatePresetName = (id: string, newName: string) => {
    setPropertyPresets(prev => prev.map(p => p.id === id ? { ...p, name: newName } : p));
  };

  const updatePresetRoom = (presetId: string, roomIndex: number, field: 'roomType' | 'count', value: string | number) => {
    setPropertyPresets(prev => prev.map(p => {
      if (p.id !== presetId) return p;
      const newRooms = [...p.rooms];
      newRooms[roomIndex] = { ...newRooms[roomIndex], [field]: value };
      return { ...p, rooms: newRooms };
    }));
  };

  const addRoomToPreset = (presetId: string) => {
    setPropertyPresets(prev => prev.map(p => {
      if (p.id !== presetId) return p;
      return { ...p, rooms: [...p.rooms, { roomType: Object.keys(roomDefinitions)[0] || "Bedroom", count: 1 }] };
    }));
  };

  const removeRoomFromPreset = (presetId: string, roomIndex: number) => {
    setPropertyPresets(prev => prev.map(p => {
      if (p.id !== presetId) return p;
      return { ...p, rooms: p.rooms.filter((_, i) => i !== roomIndex) };
    }));
  };

  // Category Management Functions
  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      const newKey = newCategoryName.toLowerCase().replace(/\s+/g, '_');
      const newCategory: CategoryDefinition = {
        key: newKey,
        title: newCategoryName,
        iconName: 'Star',
        accentColor: 'blue',
        enabledKey: 'lighting' as keyof any, // Default, can be changed
        scopeKey: 'infrastructure',
        items: []
      };
      setCategoryDefinitions(prev => [...prev, newCategory]);
      setIsAddingCategory(false);
      setNewCategoryName("");
      setExpandedCategory(newKey);
    }
  };

  const handleDeleteCategory = (key: string) => {
    if (confirm(`Delete category "${categoryDefinitions.find(c => c.key === key)?.title}"? This cannot be undone.`)) {
      setCategoryDefinitions(prev => prev.filter(c => c.key !== key));
    }
  };

  const updateCategory = (key: string, updates: Partial<CategoryDefinition>) => {
    setCategoryDefinitions(prev => prev.map(c => c.key === key ? { ...c, ...updates } : c));
  };

  const handleAddItem = (categoryKey: string) => {
    const newItem: FunctionItemDef = {
      key: `new_item_${Date.now()}`,
      label: 'New Item',
      iconName: 'Star',
      showQuantity: true,
      defaultQuantity: 1,
      fieldPath: '',
      isBoolean: false
    };
    setCategoryDefinitions(prev => prev.map(c => 
      c.key === categoryKey ? { ...c, items: [...c.items, newItem] } : c
    ));
    setEditingItemKey(newItem.key);
  };

  const updateItem = (categoryKey: string, itemKey: string, updates: Partial<FunctionItemDef>) => {
    setCategoryDefinitions(prev => prev.map(c => {
      if (c.key !== categoryKey) return c;
      return { ...c, items: c.items.map(item => item.key === itemKey ? { ...item, ...updates } : item) };
    }));
  };

  const deleteItem = (categoryKey: string, itemKey: string) => {
    setCategoryDefinitions(prev => prev.map(c => {
      if (c.key !== categoryKey) return c;
      return { ...c, items: c.items.filter(item => item.key !== itemKey) };
    }));
  };

  const moveCategory = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= categoryDefinitions.length) return;
    const newCategories = [...categoryDefinitions];
    [newCategories[index], newCategories[newIndex]] = [newCategories[newIndex], newCategories[index]];
    setCategoryDefinitions(newCategories);
  };

  const resetCategoriesToDefault = () => {
    if (confirm("Reset all categories to default configuration? This will lose any customizations.")) {
      setCategoryDefinitions(DEFAULT_CATEGORY_DEFINITIONS);
    }
  };

  return (
    <div className="h-full bg-slate-50 p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-5">
             <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-900/10">
                <Sliders className="w-7 h-7" />
             </div>
             <div>
               <h2 className="text-2xl font-black text-slate-800 tracking-tight">System Logic & Parameters</h2>
               <p className="text-sm text-slate-500 font-medium">Fine-tune calculation algorithms and manage product catalog</p>
             </div>
          </div>
          <button onClick={onClose} className="px-6 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 hover:border-slate-400 transition-all shadow-sm flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" /> Exit Settings
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 ring-1 ring-slate-200/50">
               <div className="flex items-center gap-2 mb-6 text-slate-800 font-black text-xs uppercase tracking-widest border-b border-slate-100 pb-3">
                  <ShieldAlert className="w-4 h-4 text-red-500" />
                  Calculations Rules
               </div>
               <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Safety Headroom (%)</label>
                    <input 
                      type="number" value={rules.safetyMargin}
                      onChange={(e) => setRules(prev => ({ ...prev, safetyMargin: parseInt(e.target.value) }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-5">
                     <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">KNX Devices / Line</label>
                        <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm font-bold text-slate-800" value={rules.maxKnxPerLine} onChange={(e)=>setRules(p=>({...p, maxKnxPerLine: parseInt(e.target.value)}))} />
                     </div>
                     <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">DALI Addr / Line</label>
                        <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm font-bold text-slate-800" value={rules.maxDaliPerChannel} onChange={(e)=>setRules(p=>({...p, maxDaliPerChannel: parseInt(e.target.value)}))} />
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-slate-800 rounded-2xl p-6 text-white shadow-xl">
               <h3 className="text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                 <Settings2 className="w-4 h-4 text-blue-400" /> System State
               </h3>
               <div className="space-y-3">
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Total Products</span>
                    <span className="font-bold">{csvData.length}</span>
                 </div>
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Room Templates</span>
                    <span className="font-bold">{Object.keys(roomDefinitions).length}</span>
                 </div>
               </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-8">
            {/* Room Definitions Section */}
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 ring-1 ring-slate-200/50">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3 text-slate-800 font-black text-sm uppercase tracking-[0.2em]">
                      <Layout className="w-5 h-5 text-blue-500" />
                      Room Type Templates
                  </div>
                  <button 
                    onClick={handleAddRoomType}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20"
                  >
                    <Plus className="w-4 h-4" /> Add Template
                  </button>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(Object.entries(roomDefinitions) as [string, RoomDefinition][]).map(([type, def]) => (
                    <div key={type} className="border border-slate-100 rounded-2xl p-5 bg-slate-50/30 hover:bg-white hover:border-blue-200 transition-all group">
                       <div className="flex justify-between items-start mb-4">
                          <h4 className="font-black text-slate-800 text-sm uppercase">{type}</h4>
                          <button onClick={() => handleRemoveRoomType(type)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                       
                       <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="text-[9px] font-black text-slate-400 uppercase">DALI Density</label>
                                <input 
                                  type="number" step="0.1"
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold"
                                  value={def.dali_density}
                                  onChange={(e) => updateRoomDef(type, { dali_density: parseFloat(e.target.value) || 0 })}
                                />
                             </div>
                             <div>
                                <label className="text-[9px] font-black text-slate-400 uppercase">Socket Density</label>
                                <input 
                                  type="number" step="0.1"
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold"
                                  value={def.socket_density}
                                  onChange={(e) => updateRoomDef(type, { socket_density: parseFloat(e.target.value) || 0 })}
                                />
                             </div>
                          </div>

                          <div>
                             <label className="text-[9px] font-black text-slate-400 uppercase mb-2 block">Default Functions</label>
                             <div className="flex flex-wrap gap-1.5">
                                {["Lighting", "Climate", "Curtains", "AV", "Network", "Security", "Electrical"].map(f => (
                                  <button 
                                    key={f}
                                    onClick={() => toggleRoomFunction(type, f)}
                                    className={`px-2 py-1 rounded text-[9px] font-bold uppercase transition-all ${def.default_functions.includes(f) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                                  >
                                    {f}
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
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 ring-1 ring-slate-200/50">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3 text-slate-800 font-black text-sm uppercase tracking-[0.2em]">
                      <Home className="w-5 h-5 text-emerald-500" />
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
                        onKeyDown={(e) => e.key === 'Enter' && handleConfirmAddPreset()}
                        className="px-3 py-2 border border-emerald-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                      <button onClick={handleConfirmAddPreset} className="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => setIsAddingPreset(false)} className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setIsAddingPreset(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-md shadow-emerald-500/20"
                    >
                      <Plus className="w-4 h-4" /> Add Preset
                    </button>
                  )}
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {propertyPresets.map(preset => (
                    <div key={preset.id} className="border border-slate-100 rounded-2xl p-5 bg-slate-50/30 hover:bg-white hover:border-emerald-200 transition-all group">
                       <div className="flex justify-between items-center mb-4 gap-2">
                          <input 
                             value={preset.name}
                             onChange={(e) => updatePresetName(preset.id, e.target.value)}
                             className="font-black text-slate-800 text-sm uppercase bg-transparent border-b-2 border-transparent hover:border-slate-300 focus:border-emerald-500 focus:outline-none flex-1"
                          />
                          <button onClick={() => handleDeletePreset(preset.id)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 shrink-0">
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                       <div className="space-y-2">
                          {preset.rooms.map((r, i) => (
                             <div key={i} className="flex justify-between items-center gap-2 text-sm bg-white p-2 rounded-lg border border-slate-100">
                                <select 
                                  className="bg-transparent font-medium text-slate-600 flex-1 outline-none text-xs"
                                  value={r.roomType}
                                  onChange={(e) => updatePresetRoom(preset.id, i, 'roomType', e.target.value)}
                                >
                                   {Object.keys(roomDefinitions).map(type => (
                                      <option key={type} value={type}>{type}</option>
                                   ))}
                                </select>
                                <div className="flex items-center gap-1.5">
                                   <input 
                                      type="number"
                                      min={1}
                                      className="w-12 text-right font-bold bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs"
                                      value={r.count}
                                      onChange={(e) => updatePresetRoom(preset.id, i, 'count', parseInt(e.target.value) || 1)}
                                   />
                                   <button onClick={() => removeRoomFromPreset(preset.id, i)} className="text-slate-300 hover:text-red-500 p-1">
                                     <X className="w-3 h-3" />
                                   </button>
                                </div>
                             </div>
                          ))}
                          <button onClick={() => addRoomToPreset(preset.id)} className="w-full py-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5 border border-emerald-100">
                             <Plus className="w-3 h-3" /> Add Room
                          </button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            {/* Room Planner Categories Section */}
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 ring-1 ring-slate-200/50">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3 text-slate-800 font-black text-sm uppercase tracking-[0.2em]">
                      <Layers className="w-5 h-5 text-purple-500" />
                      Room Planner Categories
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={resetCategoriesToDefault}
                      className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all"
                    >
                      <RefreshCcw className="w-3 h-3" /> Reset
                    </button>
                    {isAddingCategory ? (
                      <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                        <input 
                          autoFocus
                          type="text" 
                          placeholder="Category Name"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                          className="px-3 py-2 border border-purple-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                        <button onClick={handleAddCategory} className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => setIsAddingCategory(false)} className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setIsAddingCategory(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-purple-700 transition-all shadow-md shadow-purple-500/20"
                      >
                        <Plus className="w-4 h-4" /> Add Category
                      </button>
                    )}
                  </div>
               </div>
               
               <div className="space-y-3">
                  {categoryDefinitions.map((cat, index) => (
                    <div key={cat.key} className="border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/30 hover:bg-white hover:border-purple-200 transition-all">
                       {/* Category Header */}
                       <div 
                         className="flex justify-between items-center p-4 cursor-pointer"
                         onClick={() => setExpandedCategory(expandedCategory === cat.key ? null : cat.key)}
                       >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${cat.accentColor}-100 text-${cat.accentColor}-600`}>
                              {cat.iconName === 'Zap' && <Zap className="w-4 h-4" />}
                              {cat.iconName === 'Thermometer' && <Thermometer className="w-4 h-4" />}
                              {cat.iconName === 'Box' && <Box className="w-4 h-4" />}
                              {cat.iconName === 'Wifi' && <Wifi className="w-4 h-4" />}
                              {cat.iconName === 'Music' && <Music className="w-4 h-4" />}
                              {cat.iconName === 'Smartphone' && <Smartphone className="w-4 h-4" />}
                              {cat.iconName === 'Shield' && <Shield className="w-4 h-4" />}
                              {cat.iconName === 'Plug' && <Plug className="w-4 h-4" />}
                              {cat.iconName === 'Cog' && <Cog className="w-4 h-4" />}
                              {!['Zap', 'Thermometer', 'Box', 'Wifi', 'Music', 'Smartphone', 'Shield', 'Plug', 'Cog'].includes(cat.iconName) && <Star className="w-4 h-4" />}
                            </div>
                            <div>
                              <h4 className="font-black text-slate-800 text-sm">{cat.title}</h4>
                              <p className="text-[10px] text-slate-400">{cat.items.length} items | Scope: {cat.scopeKey}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); moveCategory(index, 'up'); }} 
                              disabled={index === 0}
                              className="p-1.5 text-slate-300 hover:text-slate-600 disabled:opacity-30"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); moveCategory(index, 'down'); }} 
                              disabled={index === categoryDefinitions.length - 1}
                              className="p-1.5 text-slate-300 hover:text-slate-600 disabled:opacity-30"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat.key); }} 
                              className="p-1.5 text-slate-300 hover:text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            {expandedCategory === cat.key ? <ChevronUp className="w-4 h-4 text-purple-500" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                          </div>
                       </div>
                       
                       {/* Category Expanded Content */}
                       {expandedCategory === cat.key && (
                         <div className="p-4 pt-0 space-y-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-2">
                           {/* Category Settings */}
                           <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-white rounded-xl border border-slate-100">
                             <div>
                               <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">Title</label>
                               <input 
                                 type="text"
                                 value={cat.title}
                                 onChange={(e) => updateCategory(cat.key, { title: e.target.value })}
                                 className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs font-bold"
                               />
                             </div>
                             <div>
                               <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">Icon</label>
                               <select 
                                 value={cat.iconName}
                                 onChange={(e) => updateCategory(cat.key, { iconName: e.target.value })}
                                 className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs font-bold"
                               >
                                 {AVAILABLE_ICONS.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                               </select>
                             </div>
                             <div>
                               <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">Color</label>
                               <select 
                                 value={cat.accentColor}
                                 onChange={(e) => updateCategory(cat.key, { accentColor: e.target.value })}
                                 className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs font-bold"
                               >
                                 {AVAILABLE_COLORS.map(color => <option key={color} value={color}>{color}</option>)}
                               </select>
                             </div>
                             <div>
                               <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block">Scope Key</label>
                               <select 
                                 value={cat.scopeKey}
                                 onChange={(e) => updateCategory(cat.key, { scopeKey: e.target.value as keyof ProjectScope })}
                                 className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs font-bold"
                               >
                                 {SCOPE_KEYS.map(sk => <option key={sk} value={sk}>{sk}</option>)}
                               </select>
                             </div>
                           </div>
                           
                           {/* Items List */}
                           <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <div>
                                <span className="text-[10px] font-black text-slate-400 uppercase">Items / Positions</span>
                                <div className="text-[9px] text-slate-400 mt-1">
                                  Default qty used when the item is enabled.
                                </div>
                              </div>
                               <button 
                                 onClick={() => handleAddItem(cat.key)}
                                 className="flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded text-[10px] font-bold uppercase hover:bg-purple-200 transition-colors"
                               >
                                 <Plus className="w-3 h-3" /> Add Item
                               </button>
                             </div>
                             
                             {cat.items.length === 0 ? (
                               <div className="text-center py-6 text-slate-400 text-xs">No items defined. Add items to customize this category.</div>
                             ) : (
                               <div className="space-y-2">
                                 {cat.items.map((item) => (
                                   <div key={item.key} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-100 group">
                                     <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-2">
                                       <input 
                                         type="text"
                                         value={item.label}
                                         onChange={(e) => updateItem(cat.key, item.key, { label: e.target.value })}
                                         placeholder="Label"
                                         className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[10px] font-bold"
                                       />
                                       <select 
                                         value={item.iconName}
                                         onChange={(e) => updateItem(cat.key, item.key, { iconName: e.target.value })}
                                         className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[10px] font-bold"
                                       >
                                         {AVAILABLE_ICONS.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                                       </select>
                                       <div className="flex items-center gap-2">
                                         <input 
                                           type="checkbox"
                                           checked={item.showQuantity}
                                           onChange={(e) => updateItem(cat.key, item.key, { showQuantity: e.target.checked })}
                                           className="rounded"
                                         />
                                         <span className="text-[9px] text-slate-500">Show Qty</span>
                                       </div>
                                       <input 
                                         type="number"
                                         value={item.defaultQuantity}
                                         onChange={(e) => updateItem(cat.key, item.key, { defaultQuantity: parseInt(e.target.value) || 1 })}
                                         placeholder="Default Qty"
                                         className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[10px] font-bold w-16"
                                       />
                                     </div>
                                     <button 
                                       onClick={() => deleteItem(cat.key, item.key)}
                                       className="p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                     >
                                       <Trash2 className="w-3 h-3" />
                                     </button>
                                   </div>
                                 ))}
                               </div>
                             )}
                           </div>
                         </div>
                       )}
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 ring-1 ring-slate-200/50">
               <div className="flex flex-wrap items-center justify-between gap-6 mb-8">
                  <div className="flex items-center gap-3 text-slate-800 font-black text-sm uppercase tracking-[0.2em]">
                      <Database className="w-5 h-5 text-indigo-500" />
                      Product Database
                  </div>
                  <div className="flex gap-3">
                       <button onClick={() => fileInputRef.current?.click()} className="flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold uppercase tracking-wider border border-indigo-100 hover:bg-indigo-100 transition-all">
                          <Upload className="w-4 h-4 mr-2" /> Replace CSV
                       </button>
                       <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv" className="hidden" />
                       <button onClick={() => setCsvData(DEFAULT_CSV_DATA)} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-all">Restore Defaults</button>
                  </div>
               </div>
               
               <div className="space-y-6">
                  <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      type="text" placeholder="Quick find product by SKU, Name or Brand..." 
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all shadow-inner"
                      value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead className="bg-[#FBFCFD] border-b border-slate-100 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                          <tr>
                            <th className="px-6 py-4">SKU / Brand</th>
                            <th className="px-6 py-4">Product Identity</th>
                            <th className="px-6 py-4">Unit Rate</th>
                            <th className="px-6 py-4 text-center">Protocol</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {currentProducts.map((product) => {
                             const isFav = preferredBrands.some(pb => pb.trim().toLowerCase() === String(product.Brand || '').trim().toLowerCase());
                             return (
                               <tr key={product.ID} className={`hover:bg-blue-50/20 transition-colors group ${isFav ? 'bg-amber-50/30' : ''}`}>
                                 <td className="px-6 py-4">
                                   <div className="flex items-center gap-2">
                                     {isFav && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
                                     <div className="text-xs font-black text-slate-800">{String(product.SKU)}</div>
                                   </div>
                                   <div className="text-[10px] font-bold text-slate-400 ml-5">{String(product.Brand)}</div>
                                 </td>
                                 <td className="px-6 py-4">
                                   <div className="font-bold text-slate-700 text-xs">{String(product.Name)}</div>
                                   <div className="text-[10px] text-slate-400 truncate max-w-[200px]">{String(product.Description || '')}</div>
                                 </td>
                                 <td className="px-6 py-4 font-black text-slate-900 tabular-nums">
                                   {parseFloat(String(product["Retail Price AED"])).toLocaleString(undefined, {minimumFractionDigits: 2})} <span className="text-[10px] text-slate-400">AED</span>
                                 </td>
                                 <td className="px-6 py-4 text-center">
                                   <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${product.Protocol?.includes('KNX') ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-500'}`}>
                                     {String(product.Protocol || 'OTHER')}
                                   </span>
                                 </td>
                               </tr>
                             );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {totalPages > 1 && (
                      <div className="bg-[#FBFCFD] border-t border-slate-100 px-6 py-4 flex justify-between items-center">
                         <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50 transition-all"><ChevronLeft className="w-4 h-4" /></button>
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Page {currentPage} of {totalPages}</span>
                         <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50 transition-all"><ChevronRight className="w-4 h-4" /></button>
                      </div>
                    )}
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

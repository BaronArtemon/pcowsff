
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Plus, Trash2, Zap, Thermometer, Box, Wifi, Music, Smartphone, RotateCcw, Check, Zap as ZapIcon, Power, X, LayoutGrid, CheckCircle2, ChevronRight, ChevronUp, ChevronDown, Settings, Star, Layers, Layout, Shield, Tablet, Smartphone as PhoneIcon, Lock, Camera, HardDrive, Apple, Home, PlayCircle, Fan, Wind, Droplets, Waves, Flower, Tv, Speaker, Radio, Plug, Router, Sprout, MoreHorizontal, Sun, Sparkles, Eye, DoorOpen, Bell, Volume2, Cog } from 'lucide-react';
import { Room, GlobalSettings, CalculationRules, RoomDefinition, ProjectScope, CsvProduct, PropertyPreset, CategoryDefinition, SCOPE_TO_CATEGORY, Floor } from '../types';
import { calculateLightingGroups } from '../utils/roomCalculations';

interface Props {
  rooms: Room[];
  setRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  addRoom: (type: string, floorId?: string) => void;
  applyPropertyPreset: (presetId: string) => void;
  propertyPresets: PropertyPreset[];
  removeRoom: (id: string) => void;
  updateRoom: (id: string, updates: any) => void;
  floors: Floor[];
  setFloors: React.Dispatch<React.SetStateAction<Floor[]>>;
  settings: GlobalSettings;
  setSettings: React.Dispatch<React.SetStateAction<GlobalSettings>>;
  rules: CalculationRules;
  roomDefinitions: Record<string, RoomDefinition>;
  csvData: CsvProduct[];
  categoryDefinitions: CategoryDefinition[];
}

// Icon mapping for dynamic icon rendering from string names
const ICON_MAP: Record<string, any> = {
  Zap: Zap, ZapIcon: Zap, Thermometer, Box, Wifi, Music, Smartphone, Power, LayoutGrid, CheckCircle2,
  ChevronRight, Settings, Star, Layers, Layout, Shield, Tablet, Phone: PhoneIcon, Lock, Camera,
  HardDrive, Apple, Home, PlayCircle, Fan, Wind, Droplets, Waves, Flower, Tv, Speaker, Radio,
  Plug, Router, Sprout, MoreHorizontal, Sun, Sparkles, Eye, DoorOpen, Bell, Volume2, Cog
};

const getIconComponent = (iconName: string) => ICON_MAP[iconName] || Settings;

// ============================================================================
// UNIFIED FUNCTION ITEM COMPONENT
// All function items use this same component with only color accents differing
// ============================================================================
interface FunctionItemProps {
  label: string;
  icon: any;
  enabled: boolean;
  quantity?: number;
  showQuantity?: boolean;
  onChange: (enabled: boolean, quantity: number) => void;
  calculatedValue?: number;
  accentColor: string; // e.g. 'amber', 'blue', 'indigo', etc.
}

const FunctionItem: React.FC<FunctionItemProps> = ({ 
  label, 
  icon: Icon, 
  enabled, 
  quantity = 1, 
  showQuantity = true,
  onChange, 
  calculatedValue,
  accentColor 
}) => {
  const isOverridden = calculatedValue !== undefined && quantity !== calculatedValue;
  
  // Color mappings for different accent colors
  const colorClasses: Record<string, { bg: string; border: string; text: string; iconBg: string; iconText: string }> = {
    amber: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', iconBg: 'bg-amber-500', iconText: 'text-white' },
    blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', iconBg: 'bg-blue-500', iconText: 'text-white' },
    indigo: { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-700', iconBg: 'bg-indigo-500', iconText: 'text-white' },
    rose: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', iconBg: 'bg-rose-500', iconText: 'text-white' },
    red: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', iconBg: 'bg-red-500', iconText: 'text-white' },
    emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', iconBg: 'bg-emerald-500', iconText: 'text-white' },
    purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', iconBg: 'bg-purple-500', iconText: 'text-white' },
    slate: { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', iconBg: 'bg-slate-500', iconText: 'text-white' },
    cyan: { bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-700', iconBg: 'bg-cyan-500', iconText: 'text-white' },
  };

  const colors = colorClasses[accentColor] || colorClasses.blue;

  if (enabled) {
    return (
      <div className={`flex items-center justify-between p-3 rounded-xl border ${colors.bg} ${colors.border} shadow-sm transition-all`}>
        <button 
          onClick={() => onChange(false, quantity)} 
          className="flex items-center gap-3 text-left flex-1 min-w-0"
        >
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${colors.iconBg} ${colors.iconText} shadow-sm`}>
            <Icon className="w-4 h-4" />
          </div>
          <span className={`text-[11px] font-black uppercase tracking-wide truncate ${colors.text}`}>{label}</span>
        </button>
        {showQuantity && (
          <div className="flex items-center gap-1.5 ml-2">
            {isOverridden && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onChange(true, calculatedValue!); }}
                className="p-1 text-slate-400 hover:text-amber-600 transition-colors"
                title={`Reset to recommended: ${calculatedValue}`}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
            <input 
              type="number" 
              min={1} 
              value={quantity}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onChange(true, parseInt(e.target.value) || 1)}
              className={`w-12 text-center text-[11px] font-black rounded-lg py-1.5 focus:ring-2 focus:ring-blue-500/20 outline-none border ${isOverridden ? 'bg-amber-100 border-amber-300 text-amber-900' : 'bg-white border-slate-200 text-slate-800'}`}
            />
          </div>
        )}
      </div>
    );
  }

  // Compact inactive style
  return (
    <button 
      onClick={() => onChange(true, quantity)}
      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-transparent bg-slate-100/50 hover:bg-slate-100 hover:border-slate-200 transition-all group"
    >
      <div className="w-6 h-6 rounded-md flex items-center justify-center bg-slate-200 text-slate-400 group-hover:bg-slate-300 transition-colors">
        <Icon className="w-3.5 h-3.5" />
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 group-hover:text-slate-600 truncate">{label}</span>
    </button>
  );
};

// Simple toggle button for boolean options (no quantity)
interface ToggleOptionProps {
  label: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  accentColor: string;
}

const ToggleOption: React.FC<ToggleOptionProps> = ({ label, enabled, onChange, accentColor }) => {
  const colorClasses: Record<string, { activeBg: string; activeText: string; activeBorder: string }> = {
    amber: { activeBg: 'bg-amber-50', activeText: 'text-amber-700', activeBorder: 'border-amber-200' },
    blue: { activeBg: 'bg-blue-50', activeText: 'text-blue-700', activeBorder: 'border-blue-200' },
    indigo: { activeBg: 'bg-indigo-50', activeText: 'text-indigo-700', activeBorder: 'border-indigo-200' },
    rose: { activeBg: 'bg-rose-50', activeText: 'text-rose-700', activeBorder: 'border-rose-200' },
    red: { activeBg: 'bg-red-50', activeText: 'text-red-700', activeBorder: 'border-red-200' },
    emerald: { activeBg: 'bg-emerald-50', activeText: 'text-emerald-700', activeBorder: 'border-emerald-200' },
    purple: { activeBg: 'bg-purple-50', activeText: 'text-purple-700', activeBorder: 'border-purple-200' },
    slate: { activeBg: 'bg-slate-100', activeText: 'text-slate-700', activeBorder: 'border-slate-300' },
    cyan: { activeBg: 'bg-cyan-50', activeText: 'text-cyan-700', activeBorder: 'border-cyan-200' },
  };
  
  const colors = colorClasses[accentColor] || colorClasses.blue;
  
  return (
    <button 
      onClick={() => onChange(!enabled)} 
      className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${enabled ? `${colors.activeBg} ${colors.activeText} ${colors.activeBorder}` : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'}`}
    >
      {label}
    </button>
  );
};

// ============================================================================
// CATEGORY DEFINITIONS - Now configurable via props
// ============================================================================

const RoomDetailModal = ({ 
  room, 
  updateRoom, 
  onClose, 
  rules, 
  def, 
  scope,
  categoryDefinitions,
  floors
}: { 
  room: Room, 
  updateRoom: (id: string, updates: any) => void, 
  onClose: () => void, 
  rules: CalculationRules, 
  def: RoomDefinition, 
  scope: ProjectScope,
  categoryDefinitions: CategoryDefinition[],
  floors: Floor[]
}) => {

  const updateFunction = (category: keyof Room['functions'], field: string, value: any) => {
    const currentCategory = room.functions[category];
    const newFunctions = { 
        ...room.functions, 
        // @ts-ignore
        [category]: { ...currentCategory, [field]: value } 
    };
    updateRoom(room.id, { functions: newFunctions });
  };

  const updateNested = (category: keyof Room['functions'], item: string, enabled: boolean, quantity: number) => {
     // @ts-ignore
     const currentCategory = room.functions[category];
     // @ts-ignore
     const newItem = { ...currentCategory[item], enabled, quantity };
     updateFunction(category, item, newItem);
  };

  const updateBooleanWithCount = (
    category: keyof Room['functions'],
    enabledField: string,
    countField: string,
    enabled: boolean,
    quantity: number
  ) => {
    // @ts-ignore
    const currentCategory = room.functions[category];
    const newCategory = {
      ...currentCategory,
      [enabledField]: enabled,
      [countField]: Math.max(1, quantity)
    };
    updateRoom(room.id, { functions: { ...room.functions, [category]: newCategory } });
  };

  // Helper to update multiple lighting fields atomically (avoids stale state issues)
  const updateLightingFields = (updates: Partial<Room['functions']['lighting']>) => {
    const currentLighting = room.functions.lighting;
    const newLighting = { ...currentLighting, ...updates };
    const newFunctions = { ...room.functions, lighting: newLighting };
    updateRoom(room.id, { functions: newFunctions });
  };
  
  // Filter categories by project scope first, then sort: active first, then inactive
  const sortedCategories = useMemo(() => {
    // Filter out categories that are disabled by project scope
    const scopedCategories = categoryDefinitions.filter(cat => {
      const scopeKey = cat.scopeKey;
      return scope[scopeKey] !== false; // Include if scope setting is true or undefined
    });
    
    const active = scopedCategories.filter(cat => {
      const fn = room.functions[cat.enabledKey];
      return fn && (fn as any).enabled;
    });
    const inactive = scopedCategories.filter(cat => {
      const fn = room.functions[cat.enabledKey];
      return !fn || !(fn as any).enabled;
    });
    return [...active, ...inactive];
  }, [room.functions, categoryDefinitions, scope]);

  const getItemDefinition = (categoryKey: string, itemKey: string) => {
    const category = categoryDefinitions.find(cat => cat.key === categoryKey);
    return category?.items.find(item => item.key === itemKey);
  };

  const orderedFloors = useMemo(() => {
    return [...floors].sort((a, b) => a.order - b.order);
  }, [floors]);

  // Render category header
  const renderCategoryHeader = (cat: CategoryDefinition, enabled: boolean) => {
    const colorClasses: Record<string, { activeBg: string; activeBorder: string; iconColor: string }> = {
      amber: { activeBg: 'bg-amber-500', activeBorder: 'border-amber-600', iconColor: 'text-amber-500' },
      blue: { activeBg: 'bg-blue-600', activeBorder: 'border-blue-700', iconColor: 'text-blue-500' },
      indigo: { activeBg: 'bg-indigo-600', activeBorder: 'border-indigo-700', iconColor: 'text-indigo-500' },
      rose: { activeBg: 'bg-rose-500', activeBorder: 'border-rose-600', iconColor: 'text-rose-500' },
      red: { activeBg: 'bg-red-500', activeBorder: 'border-red-600', iconColor: 'text-red-500' },
      emerald: { activeBg: 'bg-emerald-500', activeBorder: 'border-emerald-600', iconColor: 'text-emerald-500' },
      purple: { activeBg: 'bg-purple-600', activeBorder: 'border-purple-700', iconColor: 'text-purple-500' },
      slate: { activeBg: 'bg-slate-500', activeBorder: 'border-slate-600', iconColor: 'text-slate-500' },
      cyan: { activeBg: 'bg-cyan-500', activeBorder: 'border-cyan-600', iconColor: 'text-cyan-500' },
    };
    const colors = colorClasses[cat.accentColor] || colorClasses.blue;
    const Icon = getIconComponent(cat.iconName);

    return (
      <label className="flex items-center gap-4 cursor-pointer group">
        <div className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${enabled ? `${colors.activeBg} ${colors.activeBorder} shadow-lg` : 'bg-white border-slate-200 group-hover:border-slate-300'}`}>
          {enabled && <Check className="w-5 h-5 text-white stroke-[3px]" />}
        </div>
        <input 
          type="checkbox" 
          checked={enabled} 
          onChange={(e) => updateFunction(cat.enabledKey, 'enabled', e.target.checked)} 
          className="hidden" 
        />
        <span className="text-sm font-black uppercase tracking-[0.1em] text-slate-800 flex items-center gap-2">
          <Icon className={`w-5 h-5 ${colors.iconColor}`} />
          {cat.title}
        </span>
      </label>
    );
  };

  // Render category content based on key
  const renderCategoryContent = (cat: CategoryDefinition) => {
    const fn = room.functions[cat.enabledKey];
    if (!fn || !(fn as any).enabled) return null;
    const color = cat.accentColor;

    switch (cat.key) {
      case 'lighting':
        const lightingDefs = {
          onOffLighting: getItemDefinition('lighting', 'onOffLighting'),
          daliLighting: getItemDefinition('lighting', 'daliLighting'),
          dimming: getItemDefinition('lighting', 'dimming'),
          presenceLighting: getItemDefinition('lighting', 'presenceLighting'),
          scenes: getItemDefinition('lighting', 'scenes')
        };
        return (
          <div className="space-y-2">
            {/* Active items first */}
            {room.functions.lighting.onOffLighting && (
              <FunctionItem label="Switched Circuits" icon={Power} enabled={true} quantity={room.functions.lighting.onOffRelays} showQuantity={lightingDefs.onOffLighting?.showQuantity} onChange={(e, q) => updateLightingFields({ onOffLighting: e, onOffRelays: e ? Math.max(1, q) : 0 })} accentColor={color} />
            )}
            {room.functions.lighting.daliLighting && (
              <FunctionItem label="DALI Fixtures" icon={Sun} enabled={true} quantity={room.functions.lighting.daliBallasts} showQuantity={lightingDefs.daliLighting?.showQuantity} onChange={(e, q) => updateLightingFields({ daliLighting: e, daliBallasts: e ? Math.max(1, q) : 0 })} accentColor={color} />
            )}
            {room.functions.lighting.dimming.enabled && (
              <FunctionItem label="Phase Dimming" icon={Sparkles} enabled={true} quantity={room.functions.lighting.dimming.count} showQuantity={lightingDefs.dimming?.showQuantity} onChange={(e, q) => updateLightingFields({ dimming: { enabled: e, count: e ? Math.max(1, q) : 1 } })} accentColor={color} />
            )}
            {room.functions.lighting.presenceLighting && (
              <FunctionItem label="Presence Lighting" icon={Eye} enabled={true} quantity={room.functions.lighting.presenceLightingCount || 1} showQuantity={lightingDefs.presenceLighting?.showQuantity} onChange={(e, q) => updateBooleanWithCount('lighting', 'presenceLighting', 'presenceLightingCount', e, q)} accentColor={color} />
            )}
            {room.functions.lighting.scenes && (
              <FunctionItem label="Lighting Scenes" icon={Star} enabled={true} quantity={room.functions.lighting.scenesCount || 1} showQuantity={lightingDefs.scenes?.showQuantity} onChange={(e, q) => updateBooleanWithCount('lighting', 'scenes', 'scenesCount', e, q)} accentColor={color} />
            )}
            
            {/* Inactive items - compact at end */}
            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {!room.functions.lighting.onOffLighting && (
                <FunctionItem label="Switched" icon={Power} enabled={false} quantity={2} showQuantity={lightingDefs.onOffLighting?.showQuantity} onChange={(e, q) => updateLightingFields({ onOffLighting: e, onOffRelays: e ? Math.max(1, q) : 0 })} accentColor={color} />
              )}
              {!room.functions.lighting.daliLighting && (
                <FunctionItem label="DALI" icon={Sun} enabled={false} quantity={4} showQuantity={lightingDefs.daliLighting?.showQuantity} onChange={(e, q) => updateLightingFields({ daliLighting: e, daliBallasts: e ? Math.max(1, q) : 0 })} accentColor={color} />
              )}
              {!room.functions.lighting.dimming.enabled && (
                <FunctionItem label="Dimming" icon={Sparkles} enabled={false} quantity={1} showQuantity={lightingDefs.dimming?.showQuantity} onChange={(e, q) => updateLightingFields({ dimming: { enabled: e, count: e ? Math.max(1, q) : 1 } })} accentColor={color} />
              )}
              {!room.functions.lighting.presenceLighting && (
                <FunctionItem label="Presence" icon={Eye} enabled={false} quantity={room.functions.lighting.presenceLightingCount || 1} showQuantity={lightingDefs.presenceLighting?.showQuantity} onChange={(e, q) => updateBooleanWithCount('lighting', 'presenceLighting', 'presenceLightingCount', e, q)} accentColor={color} />
              )}
              {!room.functions.lighting.scenes && (
                <FunctionItem label="Scenes" icon={Star} enabled={false} quantity={room.functions.lighting.scenesCount || 1} showQuantity={lightingDefs.scenes?.showQuantity} onChange={(e, q) => updateBooleanWithCount('lighting', 'scenes', 'scenesCount', e, q)} accentColor={color} />
              )}
            </div>
          </div>
        );

      case 'climate':
        const climateDefs = {
          fcuSystem: getItemDefinition('climate', 'fcuSystem'),
          underfloorSystem: getItemDefinition('climate', 'underfloorSystem'),
          vrfSystem: getItemDefinition('climate', 'vrfSystem'),
          fancoilController: getItemDefinition('climate', 'fancoilController'),
          exhaustFan: getItemDefinition('climate', 'exhaustFan'),
          freshAir: getItemDefinition('climate', 'freshAir'),
          fcuUnit: getItemDefinition('climate', 'fcuUnit'),
          dehumidifier: getItemDefinition('climate', 'dehumidifier'),
          humidifier: getItemDefinition('climate', 'humidifier'),
          airPurifier: getItemDefinition('climate', 'airPurifier'),
          ultrafiltration: getItemDefinition('climate', 'ultrafiltration'),
          touchPanelControl: getItemDefinition('climate', 'touchPanelControl')
        };
        // Primary HVAC systems (independent with separate counts)
        const hvacSystems = [
          { key: 'fcuSystem', label: 'Fan Coil (FCU)', icon: Thermometer, data: room.functions.climate.fcuSystem },
          { key: 'underfloorSystem', label: 'Underfloor Heating', icon: Waves, data: room.functions.climate.underfloorSystem },
          { key: 'vrfSystem', label: 'VRF System', icon: Cog, data: room.functions.climate.vrfSystem },
        ];
        const activeHvac = hvacSystems.filter(i => i.data?.enabled);
        const inactiveHvac = hvacSystems.filter(i => !i.data?.enabled);

        // Secondary climate components
        const climateItems = [
          { key: 'fancoilController', label: 'FCU Controller', icon: Settings, data: room.functions.climate.fancoilController },
          { key: 'exhaustFan', label: 'Exhaust Fan', icon: Fan, data: room.functions.climate.exhaustFan },
          { key: 'freshAir', label: 'Fresh Air', icon: Wind, data: room.functions.climate.freshAir },
          { key: 'fcuUnit', label: 'FCU Unit', icon: Box, data: room.functions.climate.fcuUnit },
          { key: 'dehumidifier', label: 'Dehumidifier', icon: Droplets, data: room.functions.climate.dehumidifier },
          { key: 'humidifier', label: 'Humidifier', icon: Waves, data: room.functions.climate.humidifier },
          { key: 'airPurifier', label: 'Air Purifier', icon: Flower, data: room.functions.climate.airPurifier },
          { key: 'ultrafiltration', label: 'Ultrafiltration', icon: Droplets, data: room.functions.climate.ultrafiltration },
        ];
        const activeClimate = climateItems.filter(i => i.data?.enabled);
        const inactiveClimate = climateItems.filter(i => !i.data?.enabled);

        return (
          <div className="space-y-2">
            {/* Primary HVAC Systems - Active */}
            {activeHvac.map(item => (
              <FunctionItem 
                key={item.key}
                label={item.label} 
                icon={item.icon} 
                enabled={true} 
                quantity={item.data?.quantity || 1}
                showQuantity={climateDefs[item.key as keyof typeof climateDefs]?.showQuantity}
                onChange={(e, q) => updateNested('climate', item.key, e, q)} 
                accentColor={color} 
              />
            ))}

            {/* Secondary climate items - Active */}
            {activeClimate.map(item => (
              <FunctionItem 
                key={item.key}
                label={item.label} 
                icon={item.icon} 
                enabled={true} 
                quantity={item.data?.quantity || 1}
                showQuantity={climateDefs[item.key as keyof typeof climateDefs]?.showQuantity}
                onChange={(e, q) => updateNested('climate', item.key, e, q)} 
                accentColor={color} 
              />
            ))}
            
            {/* Touch Panel Control toggle */}
            {room.functions.climate.touchPanelControl && (
              <FunctionItem label="Touch Panel HVAC" icon={Tablet} enabled={true} quantity={room.functions.climate.touchPanelControlCount || 1} showQuantity={climateDefs.touchPanelControl?.showQuantity} onChange={(e, q) => updateBooleanWithCount('climate', 'touchPanelControl', 'touchPanelControlCount', e, q)} accentColor={color} />
            )}

            {/* Inactive items - compact at end */}
            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {/* Inactive HVAC systems */}
              {inactiveHvac.map(item => (
                <FunctionItem 
                  key={item.key}
                  label={item.label.split(' ')[0]} 
                  icon={item.icon} 
                  enabled={false} 
                  quantity={1}
                  showQuantity={climateDefs[item.key as keyof typeof climateDefs]?.showQuantity}
                  onChange={(e, q) => updateNested('climate', item.key, e, q)} 
                  accentColor={color} 
                />
              ))}
              {/* Inactive secondary items */}
              {inactiveClimate.map(item => (
                <FunctionItem 
                  key={item.key}
                  label={item.label.split(' ')[0]} 
                  icon={item.icon} 
                  enabled={false} 
                  quantity={1}
                  showQuantity={climateDefs[item.key as keyof typeof climateDefs]?.showQuantity}
                  onChange={(e, q) => updateNested('climate', item.key, e, q)} 
                  accentColor={color} 
                />
              ))}
              {!room.functions.climate.touchPanelControl && (
                <FunctionItem label="Touch Panel" icon={Tablet} enabled={false} quantity={room.functions.climate.touchPanelControlCount || 1} showQuantity={climateDefs.touchPanelControl?.showQuantity} onChange={(e, q) => updateBooleanWithCount('climate', 'touchPanelControl', 'touchPanelControlCount', e, q)} accentColor={color} />
              )}
            </div>
          </div>
        );

      case 'curtains':
        const curtainDefs = {
          curtainMotors: getItemDefinition('curtains', 'curtainMotors'),
          blindMotors: getItemDefinition('curtains', 'blindMotors'),
          groupControl: getItemDefinition('curtains', 'groupControl'),
          conditionalAutomation: getItemDefinition('curtains', 'conditionalAutomation')
        };
        const curtainItems = [
          { key: 'curtainMotors', label: 'Curtain Motors', icon: Layout, data: room.functions.curtains.curtainMotors },
          { key: 'blindMotors', label: 'Blind Motors', icon: Layers, data: room.functions.curtains.blindMotors },
        ];
        const activeCurtains = curtainItems.filter(i => i.data?.enabled);
        const inactiveCurtains = curtainItems.filter(i => !i.data?.enabled);

        return (
          <div className="space-y-2">
            {activeCurtains.map(item => (
              <FunctionItem key={item.key} label={item.label} icon={item.icon} enabled={true} quantity={item.data?.quantity || 1} showQuantity={curtainDefs[item.key as keyof typeof curtainDefs]?.showQuantity} onChange={(e, q) => updateNested('curtains', item.key, e, q)} accentColor={color} />
            ))}
            {room.functions.curtains.groupControl && (
              <FunctionItem label="Group Control" icon={LayoutGrid} enabled={true} quantity={room.functions.curtains.groupControlCount || 1} showQuantity={curtainDefs.groupControl?.showQuantity} onChange={(e, q) => updateBooleanWithCount('curtains', 'groupControl', 'groupControlCount', e, q)} accentColor={color} />
            )}
            {room.functions.curtains.conditionalAutomation && (
              <FunctionItem label="Conditional Automation" icon={Settings} enabled={true} quantity={room.functions.curtains.conditionalAutomationCount || 1} showQuantity={curtainDefs.conditionalAutomation?.showQuantity} onChange={(e, q) => updateBooleanWithCount('curtains', 'conditionalAutomation', 'conditionalAutomationCount', e, q)} accentColor={color} />
            )}

            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {inactiveCurtains.map(item => (
                <FunctionItem key={item.key} label={item.label.split(' ')[0]} icon={item.icon} enabled={false} quantity={1} showQuantity={curtainDefs[item.key as keyof typeof curtainDefs]?.showQuantity} onChange={(e, q) => updateNested('curtains', item.key, e, q)} accentColor={color} />
              ))}
              {!room.functions.curtains.groupControl && (
                <FunctionItem label="Group" icon={LayoutGrid} enabled={false} quantity={room.functions.curtains.groupControlCount || 1} showQuantity={curtainDefs.groupControl?.showQuantity} onChange={(e, q) => updateBooleanWithCount('curtains', 'groupControl', 'groupControlCount', e, q)} accentColor={color} />
              )}
              {!room.functions.curtains.conditionalAutomation && (
                <FunctionItem label="Automation" icon={Settings} enabled={false} quantity={room.functions.curtains.conditionalAutomationCount || 1} showQuantity={curtainDefs.conditionalAutomation?.showQuantity} onChange={(e, q) => updateBooleanWithCount('curtains', 'conditionalAutomation', 'conditionalAutomationCount', e, q)} accentColor={color} />
              )}
            </div>
          </div>
        );

      case 'panels':
        const panelDefs = {
          keypads: getItemDefinition('panels', 'keypads'),
          wallTouchPanels: getItemDefinition('panels', 'wallTouchPanels'),
          inWallTablets: getItemDefinition('panels', 'inWallTablets'),
          thermostats: getItemDefinition('panels', 'thermostats'),
          smartphoneControl: getItemDefinition('panels', 'smartphoneControl'),
          homekitIntegration: getItemDefinition('panels', 'homekitIntegration')
        };
        const panelItems = [
          { key: 'keypads', label: 'Smart Keypads', icon: LayoutGrid, data: room.functions.panels.keypads },
          { key: 'wallTouchPanels', label: 'Wall Touch Panel', icon: Tablet, data: room.functions.panels.wallTouchPanels },
          { key: 'inWallTablets', label: 'In-Wall Tablet', icon: Tablet, data: room.functions.panels.inWallTablets },
          { key: 'thermostats', label: 'Thermostat', icon: Thermometer, data: room.functions.panels.thermostats },
        ];
        const activePanels = panelItems.filter(i => i.data?.enabled);
        const inactivePanels = panelItems.filter(i => !i.data?.enabled);

        return (
          <div className="space-y-2">
            {activePanels.map(item => (
              <FunctionItem key={item.key} label={item.label} icon={item.icon} enabled={true} quantity={item.data?.quantity || 1} showQuantity={panelDefs[item.key as keyof typeof panelDefs]?.showQuantity} onChange={(e, q) => updateNested('panels', item.key, e, q)} accentColor={color} />
            ))}
            {room.functions.panels.smartphoneControl && (
              <FunctionItem label="Smartphone Control" icon={PhoneIcon} enabled={true} quantity={room.functions.panels.smartphoneControlCount || 1} showQuantity={panelDefs.smartphoneControl?.showQuantity} onChange={(e, q) => updateBooleanWithCount('panels', 'smartphoneControl', 'smartphoneControlCount', e, q)} accentColor={color} />
            )}
            {room.functions.panels.homekitIntegration && (
              <FunctionItem label="HomeKit Integration" icon={Apple} enabled={true} quantity={room.functions.panels.homekitIntegrationCount || 1} showQuantity={panelDefs.homekitIntegration?.showQuantity} onChange={(e, q) => updateBooleanWithCount('panels', 'homekitIntegration', 'homekitIntegrationCount', e, q)} accentColor={color} />
            )}

            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {inactivePanels.map(item => (
                <FunctionItem key={item.key} label={item.label.split(' ')[0]} icon={item.icon} enabled={false} quantity={1} showQuantity={panelDefs[item.key as keyof typeof panelDefs]?.showQuantity} onChange={(e, q) => updateNested('panels', item.key, e, q)} accentColor={color} />
              ))}
              {!room.functions.panels.smartphoneControl && (
                <FunctionItem label="Smartphone" icon={PhoneIcon} enabled={false} quantity={room.functions.panels.smartphoneControlCount || 1} showQuantity={panelDefs.smartphoneControl?.showQuantity} onChange={(e, q) => updateBooleanWithCount('panels', 'smartphoneControl', 'smartphoneControlCount', e, q)} accentColor={color} />
              )}
              {!room.functions.panels.homekitIntegration && (
                <FunctionItem label="HomeKit" icon={Apple} enabled={false} quantity={room.functions.panels.homekitIntegrationCount || 1} showQuantity={panelDefs.homekitIntegration?.showQuantity} onChange={(e, q) => updateBooleanWithCount('panels', 'homekitIntegration', 'homekitIntegrationCount', e, q)} accentColor={color} />
              )}
            </div>
          </div>
        );

      case 'security':
        const securityDefs = {
          doorLock: getItemDefinition('security', 'doorLock'),
          cameras: getItemDefinition('security', 'cameras'),
          videoStorage: getItemDefinition('security', 'videoStorage'),
          intercom: getItemDefinition('security', 'intercom'),
          accessController: getItemDefinition('security', 'accessController'),
          motionSensors: getItemDefinition('security', 'motionSensors'),
          videoDoorbell: getItemDefinition('security', 'videoDoorbell'),
          doorWindowSensors: getItemDefinition('security', 'doorWindowSensors')
        };
        const securityItems = [
          { key: 'doorLock', label: 'Smart Door Lock', icon: Lock, data: room.functions.security.doorLock },
          { key: 'cameras', label: 'CCTV Camera', icon: Camera, data: room.functions.security.cameras },
          { key: 'videoStorage', label: 'Video Storage (NVR)', icon: HardDrive, data: room.functions.security.videoStorage },
          { key: 'intercom', label: 'Intercom', icon: PhoneIcon, data: room.functions.security.intercom },
          { key: 'accessController', label: 'Access Controller', icon: Shield, data: room.functions.security.accessController },
          { key: 'motionSensors', label: 'Motion Sensor', icon: Eye, data: room.functions.security.motionSensors },
          { key: 'videoDoorbell', label: 'Video Doorbell', icon: Bell, data: room.functions.security.videoDoorbell },
          { key: 'doorWindowSensors', label: 'Door/Window Sensor', icon: DoorOpen, data: room.functions.security.doorWindowSensors },
        ];
        const activeSecurity = securityItems.filter(i => i.data?.enabled);
        const inactiveSecurity = securityItems.filter(i => !i.data?.enabled);

        return (
          <div className="space-y-2">
            {activeSecurity.map(item => (
              <FunctionItem 
                key={item.key} 
                label={item.label} 
                icon={item.icon} 
                enabled={true} 
                quantity={item.data?.quantity || 1} 
                calculatedValue={(item.data as any)?.recommended}
                showQuantity={securityDefs[item.key as keyof typeof securityDefs]?.showQuantity}
                onChange={(e, q) => updateNested('security', item.key, e, q)} 
                accentColor={color} 
              />
            ))}

            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {inactiveSecurity.map(item => (
                <FunctionItem key={item.key} label={item.label.split(' ')[0]} icon={item.icon} enabled={false} quantity={1} showQuantity={securityDefs[item.key as keyof typeof securityDefs]?.showQuantity} onChange={(e, q) => updateNested('security', item.key, e, q)} accentColor={color} />
              ))}
            </div>
          </div>
        );

      case 'audioVideo':
        const audioDefs = {
          multiroom: getItemDefinition('audioVideo', 'multiroom'),
          homeCinema: getItemDefinition('audioVideo', 'homeCinema'),
          speakers: getItemDefinition('audioVideo', 'speakers'),
          wallSpeakers: getItemDefinition('audioVideo', 'wallSpeakers'),
          standingSpeakers: getItemDefinition('audioVideo', 'standingSpeakers')
        };
        const avItems = [
          { key: 'multiroom', label: 'Multi-room Audio', icon: Radio, data: room.functions.audioVideo.multiroom, isZone: true },
          { key: 'homeCinema', label: 'Home Cinema', icon: Tv, data: room.functions.audioVideo.homeCinema },
        ];
        const activeAV = avItems.filter(i => i.data?.enabled);
        const inactiveAV = avItems.filter(i => !i.data?.enabled);

        return (
          <div className="space-y-2">
            {activeAV.map(item => (
              <FunctionItem 
                key={item.key} 
                label={item.label} 
                icon={item.icon} 
                enabled={true} 
                quantity={(item.isZone ? (item.data as any)?.zones : (item.data as any)?.quantity) || 1}
                showQuantity={audioDefs[item.key as keyof typeof audioDefs]?.showQuantity}
                onChange={(e, q) => item.isZone 
                  ? updateFunction('audioVideo', 'multiroom', { enabled: e, zones: q })
                  : updateNested('audioVideo', item.key, e, q)
                } 
                accentColor={color} 
              />
            ))}
            
            {/* Speaker counts */}
            {(room.functions.audioVideo.speakers > 0) && (
              <FunctionItem label="Ceiling Speakers" icon={Speaker} enabled={true} quantity={room.functions.audioVideo.speakers} showQuantity={audioDefs.speakers?.showQuantity} onChange={(e, q) => updateFunction('audioVideo', 'speakers', e ? q : 0)} accentColor={color} />
            )}
            {(room.functions.audioVideo.wallSpeakers > 0) && (
              <FunctionItem label="Wall Speakers" icon={Volume2} enabled={true} quantity={room.functions.audioVideo.wallSpeakers} showQuantity={audioDefs.wallSpeakers?.showQuantity} onChange={(e, q) => updateFunction('audioVideo', 'wallSpeakers', e ? q : 0)} accentColor={color} />
            )}
            {(room.functions.audioVideo.standingSpeakers > 0) && (
              <FunctionItem label="Standing Speakers" icon={Speaker} enabled={true} quantity={room.functions.audioVideo.standingSpeakers} showQuantity={audioDefs.standingSpeakers?.showQuantity} onChange={(e, q) => updateFunction('audioVideo', 'standingSpeakers', e ? q : 0)} accentColor={color} />
            )}

            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {inactiveAV.map(item => (
                <FunctionItem 
                  key={item.key} 
                  label={item.label.split(' ')[0]} 
                  icon={item.icon} 
                  enabled={false} 
                  quantity={1} 
                  showQuantity={audioDefs[item.key as keyof typeof audioDefs]?.showQuantity}
                  onChange={(e, q) => item.isZone 
                    ? updateFunction('audioVideo', 'multiroom', { enabled: e, zones: q })
                    : updateNested('audioVideo', item.key, e, q)
                  } 
                  accentColor={color} 
                />
              ))}
              {room.functions.audioVideo.speakers === 0 && (
                <FunctionItem label="Ceiling" icon={Speaker} enabled={false} quantity={2} showQuantity={audioDefs.speakers?.showQuantity} onChange={(e, q) => updateFunction('audioVideo', 'speakers', e ? q : 0)} accentColor={color} />
              )}
              {room.functions.audioVideo.wallSpeakers === 0 && (
                <FunctionItem label="Wall" icon={Volume2} enabled={false} quantity={2} showQuantity={audioDefs.wallSpeakers?.showQuantity} onChange={(e, q) => updateFunction('audioVideo', 'wallSpeakers', e ? q : 0)} accentColor={color} />
              )}
              {room.functions.audioVideo.standingSpeakers === 0 && (
                <FunctionItem label="Standing" icon={Speaker} enabled={false} quantity={2} showQuantity={audioDefs.standingSpeakers?.showQuantity} onChange={(e, q) => updateFunction('audioVideo', 'standingSpeakers', e ? q : 0)} accentColor={color} />
              )}
            </div>
          </div>
        );

      case 'electrical':
        const electricalDefs = {
          sockets: getItemDefinition('electrical', 'sockets'),
          switches: getItemDefinition('electrical', 'switches'),
          unifiedDesign: getItemDefinition('electrical', 'unifiedDesign')
        };
        return (
          <div className="space-y-2">
            {room.functions.electrical.sockets > 0 && (
              <FunctionItem label="Power Sockets" icon={Plug} enabled={true} quantity={room.functions.electrical.sockets} showQuantity={electricalDefs.sockets?.showQuantity} calculatedValue={room.functions.electrical.recommendedSockets} onChange={(e, q) => updateFunction('electrical', 'sockets', e ? q : 0)} accentColor={color} />
            )}
            {room.functions.electrical.switches > 0 && (
              <FunctionItem label="Switches" icon={Power} enabled={true} quantity={room.functions.electrical.switches} showQuantity={electricalDefs.switches?.showQuantity} onChange={(e, q) => updateFunction('electrical', 'switches', e ? q : 0)} accentColor={color} />
            )}
            {room.functions.electrical.unifiedDesign && (
              <FunctionItem label="Unified Design" icon={Star} enabled={true} quantity={room.functions.electrical.unifiedDesignCount || 1} showQuantity={electricalDefs.unifiedDesign?.showQuantity} onChange={(e, q) => updateBooleanWithCount('electrical', 'unifiedDesign', 'unifiedDesignCount', e, q)} accentColor={color} />
            )}

            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {room.functions.electrical.sockets === 0 && (
                <FunctionItem label="Sockets" icon={Plug} enabled={false} quantity={4} showQuantity={electricalDefs.sockets?.showQuantity} onChange={(e, q) => updateFunction('electrical', 'sockets', e ? q : 0)} accentColor={color} />
              )}
              {room.functions.electrical.switches === 0 && (
                <FunctionItem label="Switches" icon={Power} enabled={false} quantity={2} showQuantity={electricalDefs.switches?.showQuantity} onChange={(e, q) => updateFunction('electrical', 'switches', e ? q : 0)} accentColor={color} />
              )}
              {!room.functions.electrical.unifiedDesign && (
                <FunctionItem label="Unified" icon={Star} enabled={false} quantity={room.functions.electrical.unifiedDesignCount || 1} showQuantity={electricalDefs.unifiedDesign?.showQuantity} onChange={(e, q) => updateBooleanWithCount('electrical', 'unifiedDesign', 'unifiedDesignCount', e, q)} accentColor={color} />
              )}
            </div>
          </div>
        );

      case 'network':
        const networkDefs = {
          accessPoints: getItemDefinition('network', 'accessPoints'),
          switches: getItemDefinition('network', 'switches'),
          routers: getItemDefinition('network', 'routers'),
          dataPoints: getItemDefinition('network', 'dataPoints')
        };
        const networkItems = [
          { key: 'accessPoints', label: 'Access Points', icon: Wifi, data: room.functions.network.accessPoints },
          { key: 'switches', label: 'Network Switch', icon: Router, data: room.functions.network.switches },
          { key: 'routers', label: 'Routers', icon: Router, data: room.functions.network.routers },
        ];
        const activeNetwork = networkItems.filter(i => i.data?.enabled);
        const inactiveNetwork = networkItems.filter(i => !i.data?.enabled);

        return (
          <div className="space-y-2">
            {activeNetwork.map(item => (
              <FunctionItem 
                key={item.key} 
                label={item.label} 
                icon={item.icon} 
                enabled={true} 
                quantity={item.data?.quantity || 1} 
                calculatedValue={(item.data as any)?.recommended}
                showQuantity={networkDefs[item.key as keyof typeof networkDefs]?.showQuantity}
                onChange={(e, q) => updateNested('network', item.key, e, q)} 
                accentColor={color} 
              />
            ))}
            {room.functions.network.dataPoints > 0 && (
              <FunctionItem label="Ethernet Ports" icon={Plug} enabled={true} quantity={room.functions.network.dataPoints} showQuantity={networkDefs.dataPoints?.showQuantity} onChange={(e, q) => updateFunction('network', 'dataPoints', e ? q : 0)} accentColor={color} />
            )}

            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {inactiveNetwork.map(item => (
                <FunctionItem key={item.key} label={item.label.split(' ')[0]} icon={item.icon} enabled={false} quantity={1} showQuantity={networkDefs[item.key as keyof typeof networkDefs]?.showQuantity} onChange={(e, q) => updateNested('network', item.key, e, q)} accentColor={color} />
              ))}
              {room.functions.network.dataPoints === 0 && (
                <FunctionItem label="Ethernet" icon={Plug} enabled={false} quantity={2} showQuantity={networkDefs.dataPoints?.showQuantity} onChange={(e, q) => updateFunction('network', 'dataPoints', e ? q : 0)} accentColor={color} />
              )}
            </div>
          </div>
        );

      case 'specialFunction':
        const specialDefs = {
          irrigation: getItemDefinition('specialFunction', 'irrigation'),
          poolControl: getItemDefinition('specialFunction', 'poolControl'),
          sauna: getItemDefinition('specialFunction', 'sauna'),
          other: getItemDefinition('specialFunction', 'other')
        };
        const specialItems = [
          { key: 'irrigation', label: 'Irrigation', icon: Sprout, data: room.functions.specialFunction.irrigation, isZone: true },
          { key: 'poolControl', label: 'Pool Control', icon: Waves, data: room.functions.specialFunction.poolControl },
          { key: 'sauna', label: 'Sauna', icon: Thermometer, data: room.functions.specialFunction.sauna },
          { key: 'other', label: 'Other', icon: MoreHorizontal, data: room.functions.specialFunction.other },
        ];
        const activeSpecial = specialItems.filter(i => i.data?.enabled);
        const inactiveSpecial = specialItems.filter(i => !i.data?.enabled);

        return (
          <div className="space-y-2">
            {activeSpecial.map(item => (
              <FunctionItem 
                key={item.key} 
                label={item.label} 
                icon={item.icon} 
                enabled={true} 
                quantity={(item.isZone ? (item.data as any)?.zones : (item.data as any)?.quantity) || 1}
                showQuantity={specialDefs[item.key as keyof typeof specialDefs]?.showQuantity}
                onChange={(e, q) => {
                  if (item.isZone) {
                    updateFunction('specialFunction', item.key, { enabled: e, zones: q });
                  } else {
                    updateNested('specialFunction', item.key, e, q);
                  }
                }} 
                accentColor={color} 
              />
            ))}

            <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-slate-100">
              {inactiveSpecial.map(item => (
                <FunctionItem 
                  key={item.key} 
                  label={item.label} 
                  icon={item.icon} 
                  enabled={false} 
                  quantity={1} 
                  showQuantity={specialDefs[item.key as keyof typeof specialDefs]?.showQuantity}
                  onChange={(e, q) => {
                    if (item.isZone) {
                      updateFunction('specialFunction', item.key, { enabled: e, zones: q });
                    } else {
                      updateNested('specialFunction', item.key, e, q);
                    }
                  }} 
                  accentColor={color} 
                />
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Render a category card
  const renderCategory = (cat: CategoryDefinition) => {
    const fn = room.functions[cat.enabledKey];
    const enabled = fn && (fn as any).enabled;
    
    const borderColorClasses: Record<string, string> = {
      amber: enabled ? 'border-amber-100' : 'border-transparent',
      blue: enabled ? 'border-blue-100' : 'border-transparent',
      indigo: enabled ? 'border-indigo-100' : 'border-transparent',
      rose: enabled ? 'border-rose-100' : 'border-transparent',
      red: enabled ? 'border-red-100' : 'border-transparent',
      emerald: enabled ? 'border-emerald-100' : 'border-transparent',
      purple: enabled ? 'border-purple-100' : 'border-transparent',
      slate: enabled ? 'border-slate-200' : 'border-transparent',
      cyan: enabled ? 'border-cyan-100' : 'border-transparent',
    };

    return (
      <div 
        key={cat.key}
        className={`p-6 rounded-[1.5rem] border-2 flex flex-col gap-4 transition-all ${enabled ? `bg-white ${borderColorClasses[cat.accentColor]} shadow-lg` : 'bg-slate-50 border-transparent opacity-70 hover:opacity-100'}`}
      >
        {renderCategoryHeader(cat, enabled)}
        {enabled && renderCategoryContent(cat)}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-7xl max-h-[95vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 relative">
        
        {/* Modal Header */}
        <div className="px-10 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-6">
             <div className="w-14 h-14 bg-blue-600 rounded-[1.25rem] flex items-center justify-center text-white shadow-xl shadow-blue-600/20">
                <Settings className="w-7 h-7" />
             </div>
             <div>
                <input 
                  value={room.name} 
                  onChange={(e) => updateRoom(room.id, { name: e.target.value })}
                  className="text-2xl font-black text-slate-900 bg-transparent border-none p-0 focus:ring-0 placeholder-slate-300"
                  placeholder="Room Name"
                />
                <div className="flex flex-wrap items-center gap-4 mt-1">
                   <span className="text-xs font-black uppercase tracking-[0.15em] text-blue-600">{room.type}</span>
                   <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                   <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Area:</span>
                      <input 
                         type="number"
                         value={room.area}
                         onChange={(e) => updateRoom(room.id, { area: parseFloat(e.target.value) || 0 })}
                         className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-black text-center focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                      />
                      <span className="text-xs font-bold text-slate-400">m²</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Floor:</span>
                      <select
                        value={room.floor}
                        onChange={(e) => updateRoom(room.id, { floor: e.target.value })}
                        className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-black text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                      >
                        {orderedFloors.map(floor => (
                          <option key={floor.id} value={floor.id}>{floor.name}</option>
                        ))}
                      </select>
                   </div>
                </div>
             </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 transition-all">
            <X className="w-8 h-8" />
          </button>
        </div>

        {/* Modal Body - Categories in multi-column grid, sorted by active first */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/20">
           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
             {sortedCategories.map(cat => renderCategory(cat))}
           </div>
        </div>
        
        {/* Footer */}
        <div className="px-10 py-6 border-t bg-slate-50 flex justify-end gap-5">
           <button onClick={onClose} className="px-12 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-xl active:scale-95">Done</button>
        </div>
      </div>
    </div>
  );
};

export const RoomConfigurator: React.FC<Props> = ({ rooms, setRooms, addRoom, applyPropertyPreset, propertyPresets, removeRoom, updateRoom, floors, setFloors, settings, setSettings, rules, roomDefinitions, csvData, categoryDefinitions }) => {
  const [isPickingType, setIsPickingType] = useState(false);
  const [isScopeOpen, setIsScopeOpen] = useState(false);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [isFloorsCollapsed, setIsFloorsCollapsed] = useState(false);
  const [pendingFloorId, setPendingFloorId] = useState<string | null>(null);
  const [editingFloorId, setEditingFloorId] = useState<string | null>(null);
  const [editingFloorName, setEditingFloorName] = useState<string>("");
  const [pendingDeleteRoomId, setPendingDeleteRoomId] = useState<string | null>(null);
  
  const toggleScope = (key: keyof ProjectScope) => {
    setSettings(prev => ({ ...prev, projectScope: { ...prev.projectScope, [key]: !prev.projectScope[key] } }));
  };

  const handleCreateWithTemplate = (type: string) => {
    addRoom(type, pendingFloorId || undefined);
    setIsPickingType(false);
    setPendingFloorId(null);
  };

  const activeRoom = useMemo(() => rooms.find(r => r.id === activeRoomId), [rooms, activeRoomId]);
  const pendingDeleteRoom = useMemo(() => rooms.find(r => r.id === pendingDeleteRoomId) || null, [rooms, pendingDeleteRoomId]);

  const pendingDeleteFloorName = useMemo(() => {
    if (!pendingDeleteRoom) return '';
    const floor = floors.find(item => item.id === pendingDeleteRoom.floor);
    return floor?.name || pendingDeleteRoom.floor || '';
  }, [pendingDeleteRoom, floors]);

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDeleteRoom) return;
    removeRoom(pendingDeleteRoom.id);
    if (activeRoomId === pendingDeleteRoom.id) {
      setActiveRoomId(null);
    }
    setPendingDeleteRoomId(null);
  }, [pendingDeleteRoom, removeRoom, activeRoomId]);

  const isEditableTarget = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable) return true;
    const tagName = target.tagName;
    return tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT';
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;

      if (event.key === 'Escape') {
        if (pendingDeleteRoomId) {
          event.preventDefault();
          setPendingDeleteRoomId(null);
          return;
        }
        if (isPickingType) {
          event.preventDefault();
          setIsPickingType(false);
          setPendingFloorId(null);
          return;
        }
        if (isScopeOpen) {
          event.preventDefault();
          setIsScopeOpen(false);
          return;
        }
        if (activeRoomId) {
          event.preventDefault();
          setActiveRoomId(null);
        }
        return;
      }

      if (event.key === 'Enter') {
        if (pendingDeleteRoomId) {
          event.preventDefault();
          handleConfirmDelete();
          return;
        }
        if (isScopeOpen) {
          event.preventDefault();
          setIsScopeOpen(false);
          return;
        }
        if (activeRoomId) {
          event.preventDefault();
          setActiveRoomId(null);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [pendingDeleteRoomId, isPickingType, isScopeOpen, activeRoomId, handleConfirmDelete]);

  const orderedFloors = useMemo(() => {
    return [...floors].sort((a, b) => a.order - b.order);
  }, [floors]);

  const normalizeFloorOrder = (list: Floor[]) => {
    return list.map((floor, index) => ({ ...floor, order: index }));
  };

  const handleAddFloor = () => {
    const nextIndex = orderedFloors.length + 1;
    const newFloor: Floor = {
      id: `floor-${Date.now()}`,
      name: `Floor ${nextIndex}`,
      order: orderedFloors.length
    };
    setFloors(prev => normalizeFloorOrder([...prev, newFloor]));
  };

  const handleRenameFloor = (id: string, name: string) => {
    setFloors(prev => prev.map(floor => floor.id === id ? { ...floor, name } : floor));
  };

  const handleMoveFloor = (id: string, direction: 'up' | 'down') => {
    const current = [...orderedFloors];
    const index = current.findIndex(floor => floor.id === id);
    if (index === -1) return;
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= current.length) return;
    const temp = current[index];
    current[index] = current[swapIndex];
    current[swapIndex] = temp;
    setFloors(normalizeFloorOrder(current));
  };

  const handleDeleteFloor = (id: string) => {
    if (orderedFloors.length <= 1) return;
    const remaining = orderedFloors.filter(floor => floor.id !== id);
    const normalized = normalizeFloorOrder(remaining);
    const fallbackFloorId = normalized[0]?.id;
    setFloors(normalized);
    if (fallbackFloorId) {
      setRooms(prev => prev.map(room => room.floor === id ? { ...room, floor: fallbackFloorId } : room));
    }
  };

  const handleStartEditFloor = (floor: Floor) => {
    setEditingFloorId(floor.id);
    setEditingFloorName(floor.name);
  };

  const handleCommitEditFloor = () => {
    if (!editingFloorId) return;
    const trimmed = editingFloorName.trim();
    if (trimmed) {
      handleRenameFloor(editingFloorId, trimmed);
    }
    setEditingFloorId(null);
    setEditingFloorName("");
  };

  const chipColorClasses: Record<string, { bg: string; border: string; text: string; icon: string }> = {
    amber: { bg: 'bg-amber-50', border: 'border-amber-100', text: 'text-amber-700', icon: 'text-amber-600' },
    blue: { bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-700', icon: 'text-blue-600' },
    indigo: { bg: 'bg-indigo-50', border: 'border-indigo-100', text: 'text-indigo-700', icon: 'text-indigo-600' },
    rose: { bg: 'bg-rose-50', border: 'border-rose-100', text: 'text-rose-700', icon: 'text-rose-600' },
    red: { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-700', icon: 'text-red-600' },
    emerald: { bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-700', icon: 'text-emerald-600' },
    purple: { bg: 'bg-purple-50', border: 'border-purple-100', text: 'text-purple-700', icon: 'text-purple-600' },
    slate: { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', icon: 'text-slate-600' },
    cyan: { bg: 'bg-cyan-50', border: 'border-cyan-100', text: 'text-cyan-700', icon: 'text-cyan-600' },
  };

  const getValueByPath = (root: any, path: string) => {
    return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), root);
  };

  const extractActiveItems = (room: Room) => {
    const scopedCategories = categoryDefinitions.filter(cat => settings.projectScope[cat.scopeKey] !== false);
    const activeCategories = scopedCategories.filter(cat => room.functions[cat.enabledKey]?.enabled);

    return activeCategories.flatMap(cat => {
      return cat.items
        .map(item => {
          const rawValue = getValueByPath(room.functions, item.fieldPath);
          const quantityValue = item.quantityPath ? getValueByPath(room.functions, item.quantityPath) : undefined;

          let isActive = false;
          let count = 0;

          if (item.quantityPath) {
            isActive = Boolean(rawValue);
            const resolvedQuantity = quantityValue ?? 1;
            count = isActive ? Number(resolvedQuantity) : 0;
          } else if (typeof rawValue === 'number') {
            isActive = rawValue > 0;
            count = rawValue;
          } else {
            isActive = Boolean(rawValue);
            count = isActive ? 1 : 0;
          }

          if (!isActive || count <= 0) return null;

          return {
            id: `${cat.key}.${item.key}`,
            label: item.label,
            iconName: item.iconName,
            accentColor: cat.accentColor,
            count
          };
        })
        .filter(Boolean) as Array<{ id: string; label: string; iconName: string; accentColor: string; count: number }>;
    });
  };

  const aggregateItemsForRooms = (floorRooms: Room[]) => {
    const totals = new Map<string, { id: string; label: string; iconName: string; accentColor: string; count: number }>();
    floorRooms.forEach(room => {
      extractActiveItems(room).forEach(item => {
        const existing = totals.get(item.id);
        if (existing) {
          existing.count += item.count;
        } else {
          totals.set(item.id, { ...item });
        }
      });
    });
    return Array.from(totals.values());
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden">
      
      {/* Scope Modal */}
      {isScopeOpen && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
           <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200">
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex justify-between items-center">
                 <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-xl text-blue-600 shadow-sm"><LayoutGrid className="w-6 h-6" /></div>
                    <div>
                      <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">Project Scope</h3>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest opacity-60">System Technologies</p>
                    </div>
                 </div>
                 <button onClick={() => setIsScopeOpen(false)} className="p-3 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                    <X className="w-6 h-6" />
                 </button>
              </div>
              <div className="p-10">
                <div className="grid grid-cols-2 gap-5">
                  {[
                     { key: 'lightingControl', icon: ZapIcon, color: 'text-amber-500', label: 'Lighting Control' },
                     { key: 'climate', icon: Thermometer, color: 'text-blue-500', label: 'HVAC Climate' },
                     { key: 'shading', icon: Box, color: 'text-indigo-500', label: 'Automated Shading' },
                     { key: 'audio', icon: Music, color: 'text-rose-500', label: 'Multi-room Audio' },
                     { key: 'network', icon: Wifi, color: 'text-emerald-500', label: 'Wi-Fi & Network' },
                     { key: 'security', icon: Shield, color: 'text-red-500', label: 'Security' },
                     { key: 'ui', icon: Smartphone, color: 'text-purple-500', label: 'User Interfaces' },
                     { key: 'sockets', icon: Power, color: 'text-slate-600', label: 'Electrical Sockets' },
                     { key: 'infrastructure', icon: Settings, color: 'text-blue-400', label: 'Infrastructure' },
                   ].map((item) => {
                     const active = settings.projectScope[item.key as keyof ProjectScope];
                     return (
                       <button
                         key={item.key}
                         onClick={() => toggleScope(item.key as keyof ProjectScope)}
                         className={`flex items-center gap-5 p-5 rounded-[1.25rem] border-2 text-left transition-all ${active ? 'bg-blue-50/50 border-blue-500 shadow-md ring-1 ring-blue-500/10' : 'bg-white border-slate-100 hover:border-slate-200'}`}
                       >
                         <div className={`p-3 rounded-xl ${active ? 'bg-white shadow-md' : 'bg-slate-100'}`}>
                            <item.icon className={`w-6 h-6 ${active ? item.color : 'text-slate-400'}`} />
                         </div>
                         <div className="flex-1">
                            <div className={`text-xs font-black uppercase tracking-widest mb-1 ${active ? 'text-slate-900' : 'text-slate-400'}`}>{item.label}</div>
                            <div className={`text-[10px] font-black uppercase tracking-[0.2em] ${active ? 'text-blue-600' : 'text-slate-300'}`}>{active ? 'Enabled' : 'Off'}</div>
                         </div>
                         {active && <CheckCircle2 className="w-6 h-6 text-blue-500 fill-blue-500/10" />}
                       </button>
                     );
                   })}
                </div>
              </div>
              <div className="bg-slate-50 px-8 py-6 border-t border-slate-200 text-right">
                 <button onClick={() => setIsScopeOpen(false)} className="px-10 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all">Save Scope</button>
              </div>
           </div>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="bg-white px-10 py-6 border-b border-slate-200 shrink-0 flex justify-between items-center shadow-sm z-10 sticky top-0">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-8">
             <h3 className="font-black text-slate-900 text-xs uppercase tracking-[0.3em]">Rooms Planner ({rooms.length})</h3>
             <button 
               onClick={() => setIsScopeOpen(true)}
               className="flex items-center gap-3 px-5 py-2.5 bg-slate-50 border-2 border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm group"
             >
               <Settings className="w-4 h-4 group-hover:rotate-45 transition-transform" />
               Configure Project Scope
             </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative group">
              <button className="flex items-center gap-3 px-6 py-3 bg-slate-100 text-slate-700 text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-200 transition-all">
                <Home className="w-4 h-4" />
                Templates
                <ChevronRight className="w-4 h-4 rotate-90" />
              </button>
              <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">Property Layouts</div>
                {propertyPresets.map(preset => (
                  <button 
                    key={preset.id}
                    onClick={() => applyPropertyPreset(preset.id)}
                    className="w-full text-left px-5 py-4 text-xs font-black uppercase tracking-widest text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-slate-50 last:border-0"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFloorsCollapsed(prev => !prev)}
                className="flex items-center gap-2 px-3 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 border border-slate-200 rounded-full hover:text-blue-600 hover:border-blue-300 transition-all"
                title={isFloorsCollapsed ? 'Expand floors' : 'Collapse floors'}
              >
                Floors
                {isFloorsCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
              {!isFloorsCollapsed && (
                <div className="max-w-[420px] overflow-x-auto no-scrollbar">
                  <div className="flex items-center gap-2">
                    {orderedFloors.map((floor, index) => {
                      const roomCount = rooms.filter(room => room.floor === floor.id).length;
                      const isEditing = editingFloorId === floor.id;
                      return (
                        <div
                          key={floor.id}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-700"
                        >
                          {isEditing ? (
                            <input
                              autoFocus
                              value={editingFloorName}
                              onChange={(e) => setEditingFloorName(e.target.value)}
                              onBlur={handleCommitEditFloor}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCommitEditFloor();
                                if (e.key === 'Escape') { setEditingFloorId(null); setEditingFloorName(""); }
                              }}
                              className="w-28 bg-white border border-slate-200 rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                            />
                          ) : (
                            <button
                              onClick={() => handleStartEditFloor(floor)}
                              className="text-slate-700 hover:text-blue-600"
                              title="Rename floor"
                            >
                              {floor.name}
                            </button>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[9px] font-black text-slate-400">
                            {roomCount}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleMoveFloor(floor.id, 'up')}
                              disabled={index === 0}
                              className="p-1 rounded-full border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed"
                              title="Move up"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleMoveFloor(floor.id, 'down')}
                              disabled={index === orderedFloors.length - 1}
                              className="p-1 rounded-full border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed"
                              title="Move down"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteFloor(floor.id)}
                              disabled={orderedFloors.length <= 1}
                              className="p-1 rounded-full border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-300 disabled:opacity-40 disabled:cursor-not-allowed"
                              title="Delete floor"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              <button
                onClick={handleAddFloor}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-md hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Floor
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floors Compact Bar removed */}

      {isPickingType && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200"
          onClick={() => {
            setIsPickingType(false);
            setPendingFloorId(null);
          }}
        >
          <div
            className="bg-white rounded-[2rem] shadow-2xl w-full max-w-5xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-800">Select Room Template</h4>
                {pendingFloorId && (
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    Adding to {orderedFloors.find(floor => floor.id === pendingFloorId)?.name || 'Floor'}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setIsPickingType(false);
                  setPendingFloorId(null);
                }}
                className="p-3 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all"
                title="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {Object.keys(roomDefinitions).map(type => (
                  <button
                    key={type}
                    onClick={() => handleCreateWithTemplate(type)}
                    className="px-5 py-4 bg-white border-2 border-slate-200 rounded-2xl text-[11px] font-black text-slate-700 hover:bg-blue-600 hover:border-blue-600 hover:text-white uppercase tracking-widest transition-all text-center truncate shadow-sm hover:shadow-xl hover:-translate-y-1"
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Configured Rooms */}
      <div className="flex-1 overflow-y-auto p-10 pb-20">
        <div className="max-w-7xl mx-auto">
            <div className="space-y-10">
              {orderedFloors.map((floor) => {
                const floorRooms = rooms.filter(room => room.floor === floor.id);
                const floorItems = aggregateItemsForRooms(floorRooms);
                return (
                  <div key={floor.id} className="bg-white border border-slate-200 rounded-[2rem] shadow-sm p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-800">{floor.name}</h4>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 border border-slate-200 px-2 py-1 rounded-full">
                          {floorRooms.length} Rooms
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setPendingFloorId(floor.id);
                          setIsPickingType(true);
                        }}
                        className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-md hover:bg-blue-700 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        Add Room
                      </button>
                    </div>
                    {floorItems.length === 0 ? (
                      <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-6">
                        No active equipment
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 mb-6">
                        {floorItems.map(item => {
                          const Icon = getIconComponent(item.iconName);
                          const colors = chipColorClasses[item.accentColor] || chipColorClasses.blue;
                          return (
                            <div
                              key={item.id}
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${colors.bg} ${colors.border} ${colors.text} text-[10px] font-black uppercase tracking-widest`}
                            >
                              <Icon className={`w-3.5 h-3.5 ${colors.icon}`} />
                              <span className="truncate">{item.label}</span>
                              <span className="text-[10px] font-black">{item.count}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {floorRooms.length === 0 ? (
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest py-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        No rooms on this floor yet
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                        {floorRooms.map(room => (
                          <div 
                            key={room.id} 
                            onClick={() => setActiveRoomId(room.id)}
                            className="bg-white rounded-[2rem] border-2 border-slate-100 shadow-sm transition-all hover:shadow-2xl hover:border-blue-300 hover:-translate-y-2 cursor-pointer group flex flex-col overflow-hidden"
                          >
                            <div className="p-8 border-b border-slate-50 bg-slate-50/30 flex justify-between items-start">
                               <div>
                                 <h3 className="font-black text-slate-900 text-base mb-1.5 uppercase tracking-wide">{room.name}</h3>
                                 <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100/50">{room.type}</span>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{room.area} m²</span>
                                 </div>
                                 <div className="mt-3">
                                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mr-2">Floor</label>
                                   <select
                                     value={room.floor}
                                     onClick={(e) => e.stopPropagation()}
                                     onChange={(e) => updateRoom(room.id, { floor: e.target.value })}
                                     className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-black text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                                   >
                                     {orderedFloors.map(floorOption => (
                                       <option key={floorOption.id} value={floorOption.id}>{floorOption.name}</option>
                                     ))}
                                   </select>
                                 </div>
                               </div>
                              <button 
                                 onClick={(e) => { 
                                   e.stopPropagation();
                                   setPendingDeleteRoomId(room.id);
                                 }} 
                                  className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                               >
                                  <Trash2 className="w-5 h-5" />
                               </button>
                            </div>
                            
                            <div className="p-6 flex flex-wrap gap-2.5 content-start flex-1 min-h-[120px]">
                               {extractActiveItems(room).length === 0 ? (
                                 <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                                   No active equipment
                                 </div>
                               ) : (
                                 extractActiveItems(room).map(item => {
                                   const Icon = getIconComponent(item.iconName);
                                   const colors = chipColorClasses[item.accentColor] || chipColorClasses.blue;
                                   return (
                                     <div
                                       key={item.id}
                                       className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${colors.bg} ${colors.border} ${colors.text} text-[10px] font-black uppercase tracking-widest`}
                                     >
                                       <Icon className={`w-3.5 h-3.5 ${colors.icon}`} />
                                       <span className="truncate">{item.label}</span>
                                       <span className="text-[10px] font-black">{item.count}</span>
                                     </div>
                                   );
                                 })
                               )}
                            </div>

                            <div className="bg-slate-50/50 px-8 py-4 text-center border-t border-slate-50">
                               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-blue-600 transition-colors flex items-center justify-center gap-3">
                                  Open Configuration <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
                               </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
        </div>
      </div>

      {pendingDeleteRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200"
          onClick={() => setPendingDeleteRoomId(null)}
        >
          <div
            className="bg-white rounded-[2rem] shadow-2xl w-full max-w-3xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-800">Delete Room</h4>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">{pendingDeleteRoom.type}</span>
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">{pendingDeleteRoom.name}</span>
                  {pendingDeleteFloorName && (
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{pendingDeleteFloorName}</span>
                  )}
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{pendingDeleteRoom.area} m²</span>
                </div>
              </div>
              <button
                onClick={() => setPendingDeleteRoomId(null)}
                className="p-3 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all"
                title="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8">
              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-4">
                Room Planner Preview
              </div>
              {extractActiveItems(pendingDeleteRoom).length === 0 ? (
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest py-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  No active equipment configured
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {extractActiveItems(pendingDeleteRoom).map(item => {
                    const Icon = getIconComponent(item.iconName);
                    const colors = chipColorClasses[item.accentColor] || chipColorClasses.blue;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${colors.bg} ${colors.border} ${colors.text} text-[10px] font-black uppercase tracking-widest`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${colors.icon}`} />
                        <span className="truncate">{item.label}</span>
                        <span className="text-[10px] font-black">{item.count}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="mt-6 text-xs font-medium text-slate-500">
                This action cannot be undone. Review the planner preview above before confirming.
              </p>
            </div>
            <div className="px-8 py-6 border-t bg-slate-50 flex justify-end gap-4">
              <button
                onClick={() => setPendingDeleteRoomId(null)}
                className="px-8 py-3 bg-white border border-slate-200 rounded-xl text-xs font-black uppercase tracking-[0.2em] text-slate-600 hover:border-slate-300 hover:text-slate-800 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-8 py-3 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-[0.2em] hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
              >
                Delete Room
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Room Detail Modal */}
      {activeRoom && (
        <RoomDetailModal 
           room={activeRoom} 
           updateRoom={updateRoom} 
           onClose={() => setActiveRoomId(null)} 
           rules={rules}
           def={roomDefinitions[activeRoom.type] || Object.values(roomDefinitions)[0]}
           scope={settings.projectScope}
           categoryDefinitions={categoryDefinitions}
           floors={orderedFloors}
        />
      )}
    </div>
  );
};

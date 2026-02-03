
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Plus, Trash2, Zap, Thermometer, Box, Wifi, Music, Smartphone, RotateCcw, Check, Zap as ZapIcon, Power, X, LayoutGrid, CheckCircle2, ChevronRight, Settings, Star, Layers, Layout, Shield, Tablet, Smartphone as PhoneIcon, Lock, Camera, HardDrive, Apple, Home, PlayCircle, Fan, Wind, Droplets, Waves, Flower, Tv, MonitorSpeaker, ChevronDown, ChevronUp, Mic, Bot, StopCircle, Loader2, MessageSquare } from 'lucide-react';
import { Room, GlobalSettings, CalculationRules, RoomDefinition, ProjectScope, CsvProduct, PropertyPreset, ToggleWithQty } from '../types';
import { processMeetingNotes } from '../services/geminiService';
import { createNewRoom, applyRoomTypeDefaults, recalculateRoomValues } from '../utils/roomCalculations';

interface Props {
  rooms: Room[];
  setRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  addRoom: (type: string) => void;
  applyPropertyPreset: (presetId: string) => void;
  propertyPresets: PropertyPreset[];
  removeRoom: (id: string) => void;
  updateRoom: (id: string, updates: any) => void;
  settings: GlobalSettings;
  setSettings: React.Dispatch<React.SetStateAction<GlobalSettings>>;
  rules: CalculationRules;
  roomDefinitions: Record<string, RoomDefinition>;
  csvData: CsvProduct[];
}

const SmartInput = ({ value, onChange, min = 0, label, className = "" }: { value: number, onChange: (v: number) => void, min?: number, label?: string, className?: string }) => {
  return (
    <div className={`flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200 ${className}`}>
      {label && <span className="text-[10px] font-bold text-slate-400 uppercase whitespace-nowrap">{label}</span>}
      <input 
        type="number" 
        min={min} 
        className="w-12 bg-transparent text-xs font-black text-slate-800 outline-none focus:ring-0 text-right"
        value={value} 
        onChange={(e) => onChange(parseInt(e.target.value) || 0)} 
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
};

// Unified Row for features with checkboxes and quantity inputs
const FeatureRow = ({ 
  label, 
  icon: Icon, 
  quantity, 
  onRemove, 
  onQtyChange,
  showQty = true,
  calculatedValue,
  children
}: { 
  label: string, 
  icon?: any, 
  quantity?: number, 
  onRemove?: () => void, 
  onQtyChange?: (q: number) => void,
  showQty?: boolean,
  calculatedValue?: number,
  children?: React.ReactNode
}) => {
  const isOverridden = calculatedValue !== undefined && quantity !== undefined && quantity !== calculatedValue;

  return (
    <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-white shadow-sm transition-all hover:border-blue-200 group animate-in fade-in slide-in-from-top-1 duration-200">
       <div className="flex items-center gap-3 flex-1 min-w-0">
          {onRemove && (
            <button 
              onClick={onRemove} 
              className="w-5 h-5 rounded-md border-2 bg-blue-600 border-blue-600 flex items-center justify-center transition-all shadow-sm hover:bg-red-500 hover:border-red-500 group/btn"
              title="Remove Feature"
            >
               <Check className="w-3 h-3 text-white stroke-[4px] group-hover/btn:hidden" />
               <X className="w-3 h-3 text-white stroke-[4px] hidden group-hover/btn:block" />
            </button>
          )}
          {!onRemove && Icon && (
             <div className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center text-slate-400">
                <Icon className="w-3 h-3" />
             </div>
          )}
          
          <div className="flex items-center gap-2 min-w-0">
             {onRemove && Icon && <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />}
             <span className="text-[11px] font-bold text-slate-700 truncate">{label}</span>
          </div>
       </div>
       
       <div className="flex items-center gap-2">
         {children}
         {showQty && onQtyChange && quantity !== undefined && (
            <div className="flex items-center gap-1">
              {isOverridden && (
                <button
                  type="button"
                  onClick={() => onQtyChange(calculatedValue!)}
                  className="p-1 text-slate-300 hover:text-amber-600 transition-colors"
                  title={`Reset to recommended: ${calculatedValue}`}
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
              <input 
                 type="number" 
                 min={1} 
                 value={quantity}
                 onChange={(e) => onQtyChange(parseInt(e.target.value) || 0)}
                 className={`w-10 text-center text-[11px] font-black rounded-lg py-1 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none transition-all hover:bg-white ${isOverridden ? 'bg-amber-50 border border-amber-300 text-amber-900' : 'bg-slate-50 border border-slate-200'}`}
              />
            </div>
         )}
       </div>
    </div>
  );
};

// Unified Bubble Button for adding features
const BubbleButton = ({ 
  label, 
  onClick, 
  icon: Icon
}: { 
  label: string, 
  onClick: () => void, 
  icon?: any
}) => (
  <button 
    onClick={onClick} 
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-blue-600 hover:shadow-sm text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95"
  >
    {Icon && <Icon className="w-3 h-3" />}
    {label}
  </button>
);

const CategoryCard = ({ 
  title, 
  icon: Icon, 
  enabled, 
  onToggle, 
  children,
  bubbles,
  colorClass = "bg-blue-600 border-blue-700",
  textColor = "text-blue-500"
}: { 
  title: string, 
  icon: any, 
  enabled: boolean, 
  onToggle: () => void, 
  children?: React.ReactNode,
  bubbles?: React.ReactNode,
  colorClass?: string,
  textColor?: string
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={`rounded-xl border transition-all duration-300 ${enabled ? 'bg-slate-50/50 border-slate-200 shadow-sm' : 'bg-slate-50/30 border-transparent opacity-60'}`}>
      <div className={`px-3 py-2 flex items-center justify-between ${enabled && !isCollapsed ? 'border-b border-slate-100' : ''}`}>
          <label className="flex items-center gap-2 cursor-pointer group select-none flex-1">
            <div className={`w-6 h-6 rounded-lg border-2 transition-all flex items-center justify-center ${enabled ? colorClass : 'bg-white border-slate-200 group-hover:border-slate-300'}`}>
              {enabled && <Check className="w-3 h-3 text-white stroke-[4px]" />}
            </div>
            <input type="checkbox" checked={enabled} onChange={onToggle} className="hidden" />
            <span className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${enabled ? 'text-slate-800' : 'text-slate-400'}`}>
              <Icon className={`w-3 h-3 ${enabled ? textColor : 'text-slate-400'}`} /> {title}
            </span>
          </label>
          
          {enabled && (
            <button 
              onClick={(e) => { e.stopPropagation(); setIsCollapsed(!isCollapsed); }}
              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-white rounded transition-all"
            >
              {isCollapsed ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            </button>
          )}
      </div>
      
      {enabled && !isCollapsed && (
        <div className="p-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {children && <div className="space-y-1.5 mb-2">{children}</div>}
          {bubbles && (
            <div className="flex flex-wrap gap-1.5 pt-1.5">
              {bubbles}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const RoomDetailModal = ({ 
  room, 
  updateRoom, 
  onClose, 
  rules, 
  def, 
  scope 
}: { 
  room: Room, 
  updateRoom: (id: string, updates: any) => void, 
  onClose: () => void, 
  rules: CalculationRules, 
  def: RoomDefinition, 
  scope: ProjectScope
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

  const toggleFeature = (category: keyof Room['functions'], field: string, isNested: boolean = false) => {
    if (isNested) {
      // @ts-ignore
      const current = room.functions[category][field];
      updateNested(category, field, !current.enabled, current.quantity || 1);
    } else {
      // @ts-ignore
      const current = room.functions[category][field];
      if (typeof current === 'boolean') {
        updateFunction(category, field, !current);
      } else if (typeof current === 'object' && 'enabled' in current) {
         updateFunction(category, field, { ...current, enabled: !current.enabled, count: current.count || 1 });
      }
    }
  };

  // Helper to access new climate fields with fallback
  const climate = room.functions.climate;
  const hasFcu = climate.fcuSystem?.enabled || (!climate.fcuSystem && climate.type === 'fcu');
  const hasValve = climate.underfloorSystem?.enabled || (!climate.underfloorSystem && climate.type === 'valve');
  const hasVrf = climate.vrfSystem?.enabled || (!climate.vrfSystem && climate.type === 'vrf');
  
  const fcuQty = climate.fcuSystem ? climate.fcuSystem.quantity : climate.zones;
  const valveQty = climate.underfloorSystem ? climate.underfloorSystem.quantity : climate.zones;
  const vrfQty = climate.vrfSystem ? climate.vrfSystem.quantity : climate.zones;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-7xl max-h-[95vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 relative">
        
        {/* Modal Header */}
        <div className="px-8 py-6 border-b border-slate-100 bg-white flex justify-between items-center shrink-0 z-10">
          <div className="flex items-center gap-5">
             <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                <Settings className="w-6 h-6" />
             </div>
             <div>
                <input 
                  value={room.name} 
                  onChange={(e) => updateRoom(room.id, { name: e.target.value })}
                  className="text-xl font-black text-slate-900 bg-transparent border-none p-0 focus:ring-0 placeholder-slate-300 w-full"
                  placeholder="Room Name"
               />
                <div className="flex items-center gap-3 mt-1">
                   <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{room.type}</span>
                   <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Area:</span>
                      <input 
                         type="number"
                         value={room.area}
                         onChange={(e) => updateRoom(room.id, { area: parseFloat(e.target.value) || 0 })}
                         className="w-10 bg-transparent text-[10px] font-black text-center focus:outline-none"
                      />
                      <span className="text-[10px] font-bold text-slate-400">m²</span>
                   </div>
                </div>
             </div>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-900 transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-8 bg-white">
           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              
              {/* SMART LIGHTING */}
              <CategoryCard 
                title="Smart Lighting" 
                icon={ZapIcon} 
                enabled={room.functions.lighting.enabled} 
                onToggle={() => updateFunction('lighting', 'enabled', !room.functions.lighting.enabled)}
                colorClass="bg-amber-500 border-amber-600"
                textColor="text-amber-500"
                bubbles={
                  <>
                    {!room.functions.lighting.onOffLighting && <BubbleButton label="Switched Circuits" onClick={() => updateFunction('lighting', 'onOffLighting', true)} />}
                    {!room.functions.lighting.daliLighting && <BubbleButton label="DALI Fixtures" onClick={() => updateFunction('lighting', 'daliLighting', true)} />}
                    {!room.functions.lighting.dimming.enabled && <BubbleButton label="Phase Dimming" onClick={() => updateFunction('lighting', 'dimming', { enabled: true, count: 1 })} />}
                    {!room.functions.lighting.scenes && <BubbleButton label="Lighting Scenes" onClick={() => updateFunction('lighting', 'scenes', true)} />}
                    {!room.functions.lighting.presenceLighting && <BubbleButton label="Presence Lighting" icon={Shield} onClick={() => updateFunction('lighting', 'presenceLighting', true)} />}
                  </>
                }
              >
                {room.functions.lighting.onOffLighting && <FeatureRow label="Switched Circuits" quantity={room.functions.lighting.onOffRelays} onRemove={() => updateFunction('lighting', 'onOffLighting', false)} onQtyChange={(v) => updateFunction('lighting', 'onOffRelays', v)} />}
                {room.functions.lighting.daliLighting && <FeatureRow label="DALI Fixtures" quantity={room.functions.lighting.daliBallasts} onRemove={() => updateFunction('lighting', 'daliLighting', false)} onQtyChange={(v) => updateFunction('lighting', 'daliBallasts', v)} />}
                {room.functions.lighting.dimming.enabled && <FeatureRow label="Phase Dimming" quantity={room.functions.lighting.dimming.count} onRemove={() => updateFunction('lighting', 'dimming', { enabled: false, count: 1 })} onQtyChange={(v) => updateFunction('lighting', 'dimming', { enabled: true, count: v })} />}
                {room.functions.lighting.scenes && <FeatureRow label="Lighting Scenes" showQty={false} onRemove={() => updateFunction('lighting', 'scenes', false)} />}
                {room.functions.lighting.presenceLighting && <FeatureRow label="Presence Lighting" icon={Shield} showQty={false} onRemove={() => updateFunction('lighting', 'presenceLighting', false)} />}
              </CategoryCard>

              {/* CURTAINS & BLINDS */}
              <CategoryCard 
                title="Curtains & Blinds" 
                icon={Box} 
                enabled={room.functions.curtains.enabled} 
                onToggle={() => updateFunction('curtains', 'enabled', !room.functions.curtains.enabled)}
                colorClass="bg-indigo-600 border-indigo-700"
                textColor="text-indigo-500"
                bubbles={
                  <>
                    {!room.functions.curtains.curtainMotors?.enabled && <BubbleButton label="Motorized Curtains" icon={Layout} onClick={() => updateNested('curtains', 'curtainMotors', true, 1)} />}
                    {!room.functions.curtains.blindMotors?.enabled && <BubbleButton label="Motorized Blinds" icon={Layers} onClick={() => updateNested('curtains', 'blindMotors', true, 1)} />}
                    {!room.functions.curtains.groupControl && <BubbleButton label="Group Control" icon={Settings} onClick={() => updateFunction('curtains', 'groupControl', true)} />}
                    {!room.functions.curtains.conditionalAutomation && <BubbleButton label="Auto Scenes" icon={PlayCircle} onClick={() => updateFunction('curtains', 'conditionalAutomation', true)} />}
                  </>
                }
              >
                {room.functions.curtains.curtainMotors?.enabled && <FeatureRow label="Motorized Curtains" icon={Layout} quantity={room.functions.curtains.curtainMotors.quantity} onRemove={() => updateNested('curtains', 'curtainMotors', false, 1)} onQtyChange={(q) => updateNested('curtains', 'curtainMotors', true, q)} />}
                {room.functions.curtains.blindMotors?.enabled && <FeatureRow label="Motorized Blinds" icon={Layers} quantity={room.functions.curtains.blindMotors.quantity} onRemove={() => updateNested('curtains', 'blindMotors', false, 1)} onQtyChange={(q) => updateNested('curtains', 'blindMotors', true, q)} />}
                {room.functions.curtains.groupControl && <FeatureRow label="Group Control" icon={Settings} showQty={false} onRemove={() => updateFunction('curtains', 'groupControl', false)} />}
                {room.functions.curtains.conditionalAutomation && <FeatureRow label="Automated Scenes" icon={PlayCircle} showQty={false} onRemove={() => updateFunction('curtains', 'conditionalAutomation', false)} />}
              </CategoryCard>

              {/* CLIMATE CONTROL */}
              <CategoryCard 
                title="Climate" 
                icon={Thermometer} 
                enabled={room.functions.climate.enabled} 
                onToggle={() => updateFunction('climate', 'enabled', !room.functions.climate.enabled)}
                bubbles={
                  <>
                    {!hasFcu && <BubbleButton label="Fan Coil Unit" icon={Thermometer} onClick={() => updateNested('climate', 'fcuSystem', true, 1)} />}
                    {!hasValve && <BubbleButton label="Underfloor Heating" icon={Waves} onClick={() => updateNested('climate', 'underfloorSystem', true, 1)} />}
                    {!hasVrf && <BubbleButton label="VRF (AC System)" icon={Settings} onClick={() => updateNested('climate', 'vrfSystem', true, 1)} />}
                    
                    {!room.functions.climate.exhaustFan.enabled && <BubbleButton label="Exhaust Fan" icon={Fan} onClick={() => updateNested('climate', 'exhaustFan', true, 1)} />}
                    {!room.functions.climate.freshAir.enabled && <BubbleButton label="Fresh Air Intake" icon={Wind} onClick={() => updateNested('climate', 'freshAir', true, 1)} />}
                    {!room.functions.climate.dehumidifier.enabled && <BubbleButton label="Dehumidifier" icon={Droplets} onClick={() => updateNested('climate', 'dehumidifier', true, 1)} />}
                    {!room.functions.climate.humidifier.enabled && <BubbleButton label="Humidifier" icon={Waves} onClick={() => updateNested('climate', 'humidifier', true, 1)} />}
                    {!room.functions.climate.airPurifier.enabled && <BubbleButton label="Air Purifier" icon={Flower} onClick={() => updateNested('climate', 'airPurifier', true, 1)} />}
                  </>
                }
              >
                {hasFcu && <FeatureRow label="Fan Coil Unit (FCU)" icon={Thermometer} quantity={fcuQty} onRemove={() => updateNested('climate', 'fcuSystem', false, 1)} onQtyChange={(v) => updateNested('climate', 'fcuSystem', true, v)} />}
                {hasValve && <FeatureRow label="Underfloor Heating" icon={Waves} quantity={valveQty} onRemove={() => updateNested('climate', 'underfloorSystem', false, 1)} onQtyChange={(v) => updateNested('climate', 'underfloorSystem', true, v)} />}
                {hasVrf && <FeatureRow label="VRF Air Conditioning" icon={Settings} quantity={vrfQty} onRemove={() => updateNested('climate', 'vrfSystem', false, 1)} onQtyChange={(v) => updateNested('climate', 'vrfSystem', true, v)} />}
                {room.functions.climate.exhaustFan.enabled && <FeatureRow label="Exhaust Fan" icon={Fan} quantity={room.functions.climate.exhaustFan.quantity} onRemove={() => updateNested('climate', 'exhaustFan', false, 1)} onQtyChange={(q) => updateNested('climate', 'exhaustFan', true, q)} />}
                {room.functions.climate.freshAir.enabled && <FeatureRow label="Fresh Air Intake" icon={Wind} quantity={room.functions.climate.freshAir.quantity} onRemove={() => updateNested('climate', 'freshAir', false, 1)} onQtyChange={(q) => updateNested('climate', 'freshAir', true, q)} />}
                {room.functions.climate.dehumidifier.enabled && <FeatureRow label="Dehumidifier" icon={Droplets} quantity={room.functions.climate.dehumidifier.quantity} onRemove={() => updateNested('climate', 'dehumidifier', false, 1)} onQtyChange={(q) => updateNested('climate', 'dehumidifier', true, q)} />}
                {room.functions.climate.humidifier.enabled && <FeatureRow label="Humidifier" icon={Waves} quantity={room.functions.climate.humidifier.quantity} onRemove={() => updateNested('climate', 'humidifier', false, 1)} onQtyChange={(q) => updateNested('climate', 'humidifier', true, q)} />}
                {room.functions.climate.airPurifier.enabled && <FeatureRow label="Air Purifier" icon={Flower} quantity={room.functions.climate.airPurifier.quantity} onRemove={() => updateNested('climate', 'airPurifier', false, 1)} onQtyChange={(q) => updateNested('climate', 'airPurifier', true, q)} />}
                {room.functions.climate.ultrafiltration?.enabled && <FeatureRow label="Ultrafiltration" icon={Droplets} quantity={room.functions.climate.ultrafiltration.quantity} onRemove={() => updateNested('climate', 'ultrafiltration', false, 1)} onQtyChange={(q) => updateNested('climate', 'ultrafiltration', true, q)} />}
              </CategoryCard>

              {/* AUDIO / VIDEO */}
              <CategoryCard 
                title="Audio & Video" 
                icon={Music} 
                enabled={room.functions.audioVideo.enabled} 
                onToggle={() => updateFunction('audioVideo', 'enabled', !room.functions.audioVideo.enabled)}
                colorClass="bg-rose-500 border-rose-600"
                textColor="text-rose-500"
                bubbles={
                  <>
                    {(room.functions.audioVideo.speakers || 0) === 0 && <BubbleButton label="Ceiling Speakers" icon={MonitorSpeaker} onClick={() => updateFunction('audioVideo', 'speakers', 2)} />}
                    {((room.functions.audioVideo.wallSpeakers || 0) + (room.functions.audioVideo.standingSpeakers || 0)) === 0 && <BubbleButton label="Wall Speakers" icon={MonitorSpeaker} onClick={() => updateFunction('audioVideo', 'wallSpeakers', 2)} />}
                    {!room.functions.audioVideo.multiroom.enabled && <BubbleButton label="Audio Zone" icon={Music} onClick={() => updateFunction('audioVideo', 'multiroom', { enabled: true, zones: 1 })} />}
                    {!room.functions.audioVideo.homeCinema.enabled && <BubbleButton label="Home Cinema" icon={Tv} onClick={() => updateNested('audioVideo', 'homeCinema', true, 1)} />}
                  </>
                }
              >
                {(room.functions.audioVideo.speakers || 0) > 0 && <FeatureRow label="Ceiling Speakers" icon={MonitorSpeaker} quantity={room.functions.audioVideo.speakers} onRemove={() => updateFunction('audioVideo', 'speakers', 0)} onQtyChange={(v) => updateFunction('audioVideo', 'speakers', v)} />}
                {((room.functions.audioVideo.wallSpeakers || 0) + (room.functions.audioVideo.standingSpeakers || 0)) > 0 && <FeatureRow label="Wall Speakers" icon={MonitorSpeaker} quantity={(room.functions.audioVideo.wallSpeakers || 0) + (room.functions.audioVideo.standingSpeakers || 0)} onRemove={() => updateFunction('audioVideo', 'wallSpeakers', 0)} onQtyChange={(v) => updateFunction('audioVideo', 'wallSpeakers', v)} />}
                {room.functions.audioVideo.multiroom.enabled && <FeatureRow label="Audio Zone" icon={Music} quantity={room.functions.audioVideo.multiroom.zones} onRemove={() => updateFunction('audioVideo', 'multiroom', { enabled: false, zones: 1 })} onQtyChange={(q) => updateFunction('audioVideo', 'multiroom', { enabled: true, zones: q })} />}
                {room.functions.audioVideo.homeCinema.enabled && <FeatureRow label="Home Cinema" icon={Tv} quantity={room.functions.audioVideo.homeCinema.quantity} onRemove={() => updateNested('audioVideo', 'homeCinema', false, 1)} onQtyChange={(q) => updateNested('audioVideo', 'homeCinema', true, q)} />}
              </CategoryCard>

              {/* SECURITY & ACCESS */}
              <CategoryCard 
                title="Security" 
                icon={Shield} 
                enabled={room.functions.security.enabled} 
                onToggle={() => updateFunction('security', 'enabled', !room.functions.security.enabled)}
                colorClass="bg-red-500 border-red-600"
                textColor="text-red-500"
                bubbles={
                  <>
                    {!room.functions.security.cameras.enabled && <BubbleButton label="Security Camera" icon={Camera} onClick={() => updateNested('security', 'cameras', true, 1)} />}
                    {!room.functions.security.motionSensors.enabled && <BubbleButton label="Motion Sensor" icon={Shield} onClick={() => updateNested('security', 'motionSensors', true, 1)} />}
                    {!room.functions.security.doorWindowSensors.enabled && <BubbleButton label="Door/Window Sensor" icon={Settings} onClick={() => updateNested('security', 'doorWindowSensors', true, 1)} />}
                    {!room.functions.security.doorLock.enabled && <BubbleButton label="Smart Lock" icon={Lock} onClick={() => updateNested('security', 'doorLock', true, 1)} />}
                    {!room.functions.security.intercom.enabled && <BubbleButton label="Video Intercom" icon={PhoneIcon} onClick={() => updateNested('security', 'intercom', true, 1)} />}
                    {!room.functions.security.accessController.enabled && <BubbleButton label="Access Panel" icon={Lock} onClick={() => updateNested('security', 'accessController', true, 1)} />}
                    {!room.functions.security.videoStorage.enabled && <BubbleButton label="Video Storage (NVR)" icon={HardDrive} onClick={() => updateNested('security', 'videoStorage', true, 1)} />}
                  </>
                }
              >
                {room.functions.security.cameras.enabled && <FeatureRow label="Security Camera" icon={Camera} quantity={room.functions.security.cameras.quantity} onRemove={() => updateNested('security', 'cameras', false, 1)} onQtyChange={(q) => updateNested('security', 'cameras', true, q)} />}
                {room.functions.security.motionSensors.enabled && (
                  <FeatureRow
                    label="Motion Sensor"
                    icon={Shield}
                    quantity={room.functions.security.motionSensors.quantity}
                    calculatedValue={room.functions.security.motionSensors.recommended}
                    onRemove={() => updateNested('security', 'motionSensors', false, 1)}
                    onQtyChange={(q) => updateNested('security', 'motionSensors', true, q)}
                  />
                )}
                {room.functions.security.doorWindowSensors.enabled && (
                  <FeatureRow
                    label="Door/Window Sensor"
                    icon={Settings}
                    quantity={room.functions.security.doorWindowSensors.quantity}
                    onRemove={() => updateNested('security', 'doorWindowSensors', false, 1)}
                    onQtyChange={(q) => updateNested('security', 'doorWindowSensors', true, q)}
                  />
                )}
                {room.functions.security.doorLock.enabled && <FeatureRow label="Smart Lock" icon={Lock} quantity={room.functions.security.doorLock.quantity} onRemove={() => updateNested('security', 'doorLock', false, 1)} onQtyChange={(q) => updateNested('security', 'doorLock', true, q)} />}
                {room.functions.security.intercom.enabled && <FeatureRow label="Video Intercom" icon={PhoneIcon} quantity={room.functions.security.intercom.quantity} onRemove={() => updateNested('security', 'intercom', false, 1)} onQtyChange={(q) => updateNested('security', 'intercom', true, q)} />}
                {room.functions.security.accessController.enabled && <FeatureRow label="Access Control Panel" icon={Lock} quantity={room.functions.security.accessController.quantity} onRemove={() => updateNested('security', 'accessController', false, 1)} onQtyChange={(q) => updateNested('security', 'accessController', true, q)} />}
                {room.functions.security.videoStorage.enabled && <FeatureRow label="Video Storage (NVR)" icon={HardDrive} quantity={room.functions.security.videoStorage.quantity} onRemove={() => updateNested('security', 'videoStorage', false, 1)} onQtyChange={(q) => updateNested('security', 'videoStorage', true, q)} />}
              </CategoryCard>

              {/* CONTROL INTERFACES */}
              <CategoryCard 
                title="Control Interfaces" 
                icon={Smartphone} 
                enabled={room.functions.panels.enabled} 
                onToggle={() => updateFunction('panels', 'enabled', !room.functions.panels.enabled)}
                colorClass="bg-purple-600 border-purple-700"
                textColor="text-purple-500"
                bubbles={
                  <>
                    {!room.functions.panels.keypads.enabled && <BubbleButton label="Wall Keypad" icon={LayoutGrid} onClick={() => updateNested('panels', 'keypads', true, 1)} />}
                    {!room.functions.panels.wallTouchPanels.enabled && <BubbleButton label="Wall Touch Panel" icon={Tablet} onClick={() => updateNested('panels', 'wallTouchPanels', true, 1)} />}
                    {!room.functions.panels.inWallTablets.enabled && <BubbleButton label="In-Wall Tablet" icon={Tablet} onClick={() => updateNested('panels', 'inWallTablets', true, 1)} />}
                    {!room.functions.panels.thermostats.enabled && <BubbleButton label="Thermostat" icon={Thermometer} onClick={() => updateNested('panels', 'thermostats', true, 1)} />}
                    {!room.functions.panels.smartphoneControl && <BubbleButton label="Smartphone Control" icon={Smartphone} onClick={() => updateFunction('panels', 'smartphoneControl', true)} />}
                    {!room.functions.panels.homekitIntegration && <BubbleButton label="HomeKit" icon={Apple} onClick={() => updateFunction('panels', 'homekitIntegration', true)} />}
                  </>
                }
              >
                {room.functions.panels.keypads.enabled && <FeatureRow label="Wall Keypad" icon={LayoutGrid} quantity={room.functions.panels.keypads.quantity} onRemove={() => updateNested('panels', 'keypads', false, 1)} onQtyChange={(q) => updateNested('panels', 'keypads', true, q)} />}
                {room.functions.panels.wallTouchPanels.enabled && <FeatureRow label="Wall Touch Panel" icon={Tablet} quantity={room.functions.panels.wallTouchPanels.quantity} onRemove={() => updateNested('panels', 'wallTouchPanels', false, 1)} onQtyChange={(q) => updateNested('panels', 'wallTouchPanels', true, q)} />}
                {room.functions.panels.inWallTablets.enabled && <FeatureRow label="In-Wall Tablet" icon={Tablet} quantity={room.functions.panels.inWallTablets.quantity} onRemove={() => updateNested('panels', 'inWallTablets', false, 1)} onQtyChange={(q) => updateNested('panels', 'inWallTablets', true, q)} />}
                {room.functions.panels.thermostats.enabled && <FeatureRow label="Thermostat" icon={Thermometer} quantity={room.functions.panels.thermostats.quantity} onRemove={() => updateNested('panels', 'thermostats', false, 1)} onQtyChange={(q) => updateNested('panels', 'thermostats', true, q)} />}
                {room.functions.panels.smartphoneControl && <FeatureRow label="Smartphone Control" icon={Smartphone} showQty={false} onRemove={() => updateFunction('panels', 'smartphoneControl', false)} />}
                {room.functions.panels.homekitIntegration && <FeatureRow label="HomeKit Integration" icon={Apple} showQty={false} onRemove={() => updateFunction('panels', 'homekitIntegration', false)} />}
              </CategoryCard>

              {/* NETWORK / WIFI */}
              <CategoryCard 
                title="Network" 
                icon={Wifi} 
                enabled={room.functions.network.enabled} 
                onToggle={() => updateFunction('network', 'enabled', !room.functions.network.enabled)}
                colorClass="bg-emerald-500 border-emerald-600"
                textColor="text-emerald-500"
                bubbles={
                  <>
                    {!room.functions.network.accessPoints.enabled && <BubbleButton label="Wi-Fi AP" icon={Wifi} onClick={() => updateNested('network', 'accessPoints', true, 1)} />}
                    {room.functions.network.dataPoints === 0 && <BubbleButton label="Ethernet Ports" icon={HardDrive} onClick={() => updateFunction('network', 'dataPoints', 2)} />}
                    {!room.functions.network.switches.enabled && <BubbleButton label="Network Switch" icon={HardDrive} onClick={() => updateNested('network', 'switches', true, 1)} />}
                    {!room.functions.network.routers.enabled && <BubbleButton label="Router" icon={Wifi} onClick={() => updateNested('network', 'routers', true, 1)} />}
                  </>
                }
              >
                {room.functions.network.accessPoints.enabled && (
                  <FeatureRow
                    label="Wi-Fi Access Point"
                    icon={Wifi}
                    quantity={room.functions.network.accessPoints.quantity}
                    calculatedValue={room.functions.network.accessPoints.recommended}
                    onRemove={() => updateNested('network', 'accessPoints', false, 1)}
                    onQtyChange={(q) => updateNested('network', 'accessPoints', true, q)}
                  />
                )}
                {room.functions.network.dataPoints > 0 && <FeatureRow label="Ethernet Ports" icon={HardDrive} quantity={room.functions.network.dataPoints} onRemove={() => updateFunction('network', 'dataPoints', 0)} onQtyChange={(v) => updateFunction('network', 'dataPoints', v)} />}
                {room.functions.network.switches.enabled && <FeatureRow label="Network Switch" icon={HardDrive} quantity={room.functions.network.switches.quantity} onRemove={() => updateNested('network', 'switches', false, 1)} onQtyChange={(q) => updateNested('network', 'switches', true, q)} />}
                {room.functions.network.routers.enabled && <FeatureRow label="Router/Gateway" icon={Wifi} quantity={room.functions.network.routers.quantity} onRemove={() => updateNested('network', 'routers', false, 1)} onQtyChange={(q) => updateNested('network', 'routers', true, q)} />}
              </CategoryCard>

              {/* ELECTRICAL / SOCKETS */}
              <CategoryCard 
                title="Electrical" 
                icon={Power} 
                enabled={room.functions.electrical.enabled} 
                onToggle={() => updateFunction('electrical', 'enabled', !room.functions.electrical.enabled)}
                colorClass="bg-slate-500 border-slate-600"
                textColor="text-slate-500"
                bubbles={
                  <>
                    {(room.functions.electrical.switches || 0) === 0 && <BubbleButton label="Light Switches" icon={Power} onClick={() => updateFunction('electrical', 'switches', 2)} />}
                    {!room.functions.electrical.unifiedDesign && <BubbleButton label="Matching Finishes" icon={Star} onClick={() => updateFunction('electrical', 'unifiedDesign', true)} />}
                  </>
                }
              >
                <FeatureRow
                  label="Power Sockets"
                  icon={Power}
                  quantity={room.functions.electrical.sockets}
                  calculatedValue={room.functions.electrical.recommendedSockets}
                  onQtyChange={(v) => updateFunction('electrical', 'sockets', v)}
                />
                {(room.functions.electrical.switches || 0) > 0 && <FeatureRow label="Light Switches" icon={Power} quantity={room.functions.electrical.switches} onRemove={() => updateFunction('electrical', 'switches', 0)} onQtyChange={(v) => updateFunction('electrical', 'switches', v)} />}
                {room.functions.electrical.unifiedDesign && <FeatureRow label="Matching Finishes" icon={Star} showQty={false} onRemove={() => updateFunction('electrical', 'unifiedDesign', false)} />}
              </CategoryCard>

           </div>
        </div>
        
        {/* Footer */}
        <div className="px-8 py-5 border-t bg-white flex justify-end gap-5">
           <button onClick={onClose} className="px-10 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-xl active:scale-95">Save Project Changes</button>
        </div>
      </div>
    </div>
  );
};

export const RoomConfigurator: React.FC<Props> = ({ rooms, setRooms, addRoom, applyPropertyPreset, propertyPresets, removeRoom, updateRoom, settings, setSettings, rules, roomDefinitions, csvData }) => {
  const [isPickingType, setIsPickingType] = useState(false);
  const [isScopeOpen, setIsScopeOpen] = useState(false);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  
  // Transcript State
  const [transcriptText, setTranscriptText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessingTranscript, setIsProcessingTranscript] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      // @ts-ignore
      const recognition = new window.webkitSpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      
      recognition.onresult = (event: any) => {
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          }
        }
        if (final) {
          setTranscriptText(prev => prev + ' ' + final);
        }
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setTranscriptText(""); // Clear previous text when starting new recording
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  const handleProcessTranscript = async () => {
    if (!transcriptText.trim()) return;
    
    setIsProcessingTranscript(true);
    try {
      const updates = await processMeetingNotes(transcriptText, rooms);
      
      if (updates && Object.keys(updates).length > 0) {
        let updatedRooms = [...rooms];
        const actions = Array.isArray(updates) ? updates : [];
        
        if (!Array.isArray(updates)) {
             updatedRooms = rooms.map(r => {
              if (updates[r.id]) {
                const newFunctions = { ...r.functions };
                const changes = updates[r.id];
                Object.keys(changes).forEach(category => {
                  // @ts-ignore
                  if (newFunctions[category]) {
                     // @ts-ignore
                     newFunctions[category] = { ...newFunctions[category], ...changes[category] };
                  }
                });
                return { ...r, functions: newFunctions };
              }
              return r;
            });
        } else {
            actions.forEach((action: any) => {
                if (action.action === 'create') {
                    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                    let newRoom = createNewRoom(id, action.name || "New Room", settings, rules, roomDefinitions);
                    if (action.type) newRoom = applyRoomTypeDefaults(newRoom, settings, action.type, roomDefinitions);
                    if (action.functions) {
                        Object.keys(action.functions).forEach(cat => {
                            // @ts-ignore
                            if (newRoom.functions[cat]) newRoom.functions[cat] = { ...newRoom.functions[cat], ...action.functions[cat] };
                        });
                    }
                    newRoom = recalculateRoomValues(newRoom, settings, rules, roomDefinitions);
                    updatedRooms.push(newRoom);
                } else if (action.action === 'update') {
                    const idx = updatedRooms.findIndex(r => r.id === action.id);
                    if (idx !== -1) {
                        let room = { ...updatedRooms[idx] };
                        if (action.name) room.name = action.name;
                        if (action.functions) {
                             Object.keys(action.functions).forEach(cat => {
                                // @ts-ignore
                                if (room.functions[cat]) room.functions[cat] = { ...room.functions[cat], ...action.functions[cat] };
                            });
                        }
                        updatedRooms[idx] = room;
                    }
                } else if (action.action === 'delete') {
                    updatedRooms = updatedRooms.filter(r => r.id !== action.id);
                }
            });
        }

        setRooms(updatedRooms);
        setIsTranscriptOpen(false);
        setTranscriptText("");
      } else {
        alert("AI couldn't identify specific room updates from the text.");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to process instructions. Please try again.");
    } finally {
      setIsProcessingTranscript(false);
    }
  };

  const toggleScope = (key: keyof ProjectScope) => {
    setSettings(prev => ({ ...prev, projectScope: { ...prev.projectScope, [key]: !prev.projectScope[key] } }));
  };

  const handleCreateWithTemplate = (type: string) => {
    addRoom(type);
    setIsPickingType(false);
  };

  const activeRoom = useMemo(() => rooms.find(r => r.id === activeRoomId), [rooms, activeRoomId]);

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

      {/* Transcript Modal */}
      {isTranscriptOpen && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
           <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[80vh]">
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex justify-between items-center shrink-0">
                 <div className="flex items-center gap-4">
                    <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600 shadow-sm"><Bot className="w-6 h-6" /></div>
                    <div>
                      <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">Meeting Assistant</h3>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest opacity-60">Voice or Text Instructions</p>
                    </div>
                 </div>
                 <button onClick={() => setIsTranscriptOpen(false)} className="p-3 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                    <X className="w-6 h-6" />
                 </button>
              </div>
              
              <div className="p-8 flex-1 flex flex-col min-h-0">
                 <div className="bg-blue-50 rounded-xl p-4 mb-4 flex gap-3 text-blue-800 text-xs font-medium leading-relaxed">
                    <MessageSquare className="w-5 h-5 shrink-0" />
                    <p>Describe changes naturally. Example: "Add a home cinema to the Living Room with 4 speakers, and enable underfloor heating in all bathrooms."</p>
                 </div>
                 
                 <textarea 
                    className="flex-1 w-full bg-white border-2 border-slate-200 rounded-2xl p-5 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none resize-none mb-4"
                    placeholder="Paste meeting notes or start recording..."
                    value={transcriptText}
                    onChange={(e) => setTranscriptText(e.target.value)}
                 />
                 
                 <div className="flex justify-between items-center">
                    {recognitionRef.current ? (
                      <button 
                        onClick={toggleRecording}
                        className={`flex items-center gap-3 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                      >
                        {isRecording ? <StopCircle className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        {isRecording ? "Stop Recording" : "Start Recording"}
                      </button>
                    ) : <div />}
                    
                    <button 
                       onClick={handleProcessTranscript}
                       disabled={isProcessingTranscript || !transcriptText.trim()}
                       className="flex items-center gap-3 px-8 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20 transition-all"
                    >
                       {isProcessingTranscript ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
                       Process Instructions
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="bg-white px-3 py-2 border-b border-slate-200 shrink-0 flex justify-between items-center shadow-sm z-10 sticky top-0">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-2 lg:gap-4">
             <h3 className="font-black text-slate-900 text-[10px] uppercase tracking-widest hidden sm:block">Rooms ({rooms.length})</h3>
             <h3 className="font-black text-slate-900 text-[10px] uppercase tracking-widest sm:hidden">{rooms.length}</h3>
             
             <div className="flex gap-1.5">
               <button 
                 onClick={() => setIsScopeOpen(true)}
                 className="flex items-center gap-1 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[9px] font-black uppercase tracking-wider text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all group"
                 title="Configure Project Scope"
               >
                 <Settings className="w-3 h-3 group-hover:rotate-45 transition-transform" />
                 <span className="hidden sm:inline">Scope</span>
               </button>
               
               <button 
                 onClick={() => setIsTranscriptOpen(true)}
                 className="flex items-center gap-1 px-2 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-black uppercase tracking-wider text-indigo-600 hover:border-indigo-400 hover:bg-indigo-100 transition-all"
                 title="AI Meeting Assistant"
               >
                 <Bot className="w-3 h-3" />
                 <span className="hidden sm:inline">AI</span>
               </button>
             </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Templates Button - Responsive */}
            <div className="relative">
              <button 
                onClick={() => setIsTemplatesOpen(!isTemplatesOpen)}
                className={`flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 text-slate-700 text-[9px] font-black uppercase tracking-wider rounded-lg hover:bg-slate-200 transition-all ${isTemplatesOpen ? 'bg-slate-200 shadow-inner' : ''}`}
                title="Property Templates"
              >
                <Home className="w-3 h-3" />
                <span className="hidden sm:inline">Presets</span>
                <ChevronRight className={`w-3 h-3 transition-transform duration-200 ${isTemplatesOpen ? '-rotate-90' : 'rotate-90'}`} />
              </button>
              
              {/* Backdrop for closing */}
              {isTemplatesOpen && (
                <div className="fixed inset-0 z-40" onClick={() => setIsTemplatesOpen(false)} />
              )}

              {/* Templates Dropdown */}
              {isTemplatesOpen && (
                <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-slate-200 rounded-xl shadow-xl animate-in fade-in zoom-in-95 duration-200 z-50 overflow-hidden">
                  <div className="p-2 bg-slate-50 border-b border-slate-100 text-[9px] font-black text-slate-400 uppercase tracking-wider">Property Layouts</div>
                  {propertyPresets.map(preset => (
                    <button 
                      key={preset.id}
                      onClick={() => { applyPropertyPreset(preset.id); setIsTemplatesOpen(false); }}
                      className="w-full text-left px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-slate-50 last:border-0"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button 
              onClick={() => setIsPickingType(!isPickingType)}
              className="flex items-center px-2.5 py-1.5 bg-blue-600 text-white text-[9px] font-black uppercase tracking-wider rounded-lg shadow-md hover:bg-blue-700 transition-all active:scale-95 whitespace-nowrap"
            >
              {isPickingType ? <X className="w-3 h-3 sm:mr-1.5" /> : <Plus className="w-3 h-3 sm:mr-1.5" />}
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>
      </div>

      {isPickingType && (
         <div className="bg-slate-100 p-3 border-b border-slate-200 animate-in slide-in-from-top-4 duration-300">
            <div className="max-w-7xl mx-auto">
               <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-2">Select Room Type</h4>
               <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-2">
                  {Object.keys(roomDefinitions).map(type => (
                      <button key={type} onClick={() => handleCreateWithTemplate(type)} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-[9px] font-black text-slate-700 hover:bg-blue-600 hover:border-blue-600 hover:text-white uppercase tracking-wider transition-all text-center truncate shadow-sm hover:shadow-lg hover:-translate-y-0.5">
                        {type}
                      </button>
                  ))}
               </div>
            </div>
         </div>
      )}

      {/* Grid of Configured Rooms */}
      <div className="flex-1 overflow-y-auto p-3 pb-12">
        <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
              {rooms.map(room => (
                  <div 
                    key={room.id} 
                    onClick={() => setActiveRoomId(room.id)}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-lg hover:border-blue-300 hover:-translate-y-1 cursor-pointer group flex flex-col overflow-hidden"
                  >
                    <div className="p-3 border-b border-slate-50 bg-slate-50/30 flex justify-between items-start">
                       <div>
                         <h3 className="font-black text-slate-900 text-xs mb-1 uppercase tracking-wide truncate">{room.name}</h3>
                         <div className="flex items-center gap-2">
                            <span className="text-[8px] font-black text-blue-600 uppercase tracking-wider bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100/50">{room.type}</span>
                            <span className="text-[8px] font-black text-slate-400 uppercase">{room.area}m²</span>
                         </div>
                       </div>
                       <button 
                          onClick={(e) => { e.stopPropagation(); removeRoom(room.id); }} 
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                       >
                          <Trash2 className="w-3.5 h-3.5" />
                       </button>
                    </div>
                    
                    <div className="p-2.5 flex flex-wrap gap-1.5 content-start flex-1 min-h-[70px]">
                       {settings.projectScope.lightingControl && room.functions.lighting.enabled && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 rounded-lg border border-amber-100 text-[8px] font-black uppercase tracking-wider text-amber-700">
                             <ZapIcon className="w-2.5 h-2.5" />
                             {room.functions.lighting.daliLighting ? 'DALI' : 'Relay'}
                          </div>
                       )}
                       {settings.projectScope.climate && room.functions.climate.enabled && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 rounded-lg border border-blue-100 text-[8px] font-black uppercase tracking-wider text-blue-700">
                             <Thermometer className="w-2.5 h-2.5" />
                             HVAC
                          </div>
                       )}
                       {settings.projectScope.shading && room.functions.curtains.enabled && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-indigo-50 rounded-lg border border-indigo-100 text-[8px] font-black uppercase tracking-wider text-indigo-700">
                             <Box className="w-2.5 h-2.5" />
                             {(room.functions.curtains.curtainMotors.enabled ? room.functions.curtains.curtainMotors.quantity : 0)
                               + (room.functions.curtains.blindMotors.enabled ? room.functions.curtains.blindMotors.quantity : 0)}M
                          </div>
                       )}
                       {room.functions.audioVideo.enabled && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-rose-50 rounded-lg border border-rose-100 text-[8px] font-black uppercase tracking-wider text-rose-700">
                             <Music className="w-2.5 h-2.5" /> AV
                          </div>
                       )}
                       {room.functions.panels.enabled && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-purple-50 rounded-lg border border-purple-100 text-[8px] font-black uppercase tracking-wider text-purple-700">
                             <Smartphone className="w-2.5 h-2.5" /> UI
                          </div>
                       )}
                    </div>

                    <div className="bg-slate-50/50 px-3 py-2 text-center border-t border-slate-50">
                       <span className="text-[8px] font-black uppercase tracking-wider text-slate-400 group-hover:text-blue-600 transition-colors flex items-center justify-center gap-1.5">
                          Configure <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                       </span>
                    </div>
                  </div>
              ))}
            </div>
        </div>
      </div>

      {/* Room Detail Modal */}
      {activeRoom && (
        <RoomDetailModal 
           room={activeRoom} 
           updateRoom={updateRoom} 
           onClose={() => setActiveRoomId(null)} 
           rules={rules}
           def={roomDefinitions[activeRoom.type] || Object.values(roomDefinitions)[0]}
           scope={settings.projectScope}
        />
      )}
    </div>
  );
};

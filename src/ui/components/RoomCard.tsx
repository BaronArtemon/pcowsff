
import React from 'react';
import { RoomInput, RoomToggles } from '../../types';
import { Trash2, Settings2 } from 'lucide-react';
import { ROOM_PROFILES } from '../../constants';

interface Props {
  room: RoomInput;
  onChange: (r: RoomInput) => void;
  onDelete: () => void;
}

export const RoomCard: React.FC<Props> = ({ room, onChange, onDelete }) => {
  
  const toggleFeature = (key: keyof RoomToggles) => {
    onChange({
      ...room,
      toggles: { ...room.toggles, [key]: !room.toggles[key] }
    });
  };

  const setType = (type: string) => {
    const defaults = ROOM_PROFILES[type]?.defaults || ROOM_PROFILES['Bedroom'].defaults;
    onChange({ ...room, type, toggles: { ...defaults } });
  };

  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <input 
            className="font-bold text-lg text-slate-800 w-full border-none focus:ring-0 p-0"
            value={room.name}
            onChange={(e) => onChange({...room, name: e.target.value})}
            placeholder="Room Name"
          />
          <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
            <select 
              value={room.type} 
              onChange={(e) => setType(e.target.value)}
              className="bg-slate-100 border-none rounded py-0.5 px-2 text-xs font-medium"
            >
              {Object.keys(ROOM_PROFILES).map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            <div className="flex items-center bg-slate-100 rounded px-2">
               <input 
                 type="number" 
                 className="w-10 bg-transparent border-none text-center text-xs font-mono p-0.5"
                 value={room.area_m2}
                 onChange={(e) => onChange({...room, area_m2: parseFloat(e.target.value) || 0})}
               />
               <span className="text-xs">m²</span>
            </div>
          </div>
        </div>
        <button onClick={onDelete} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        {Object.entries(room.toggles).map(([key, val]) => {
           if (key === 'dali_only') return null; // Internal flag often not shown directly
           return (
             <button
               key={key}
               onClick={() => toggleFeature(key as keyof RoomToggles)}
               className={`text-[10px] uppercase font-bold py-1.5 rounded border transition-all ${val ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-100 text-slate-400'}`}
             >
               {key}
             </button>
           );
        })}
      </div>
    </div>
  );
};

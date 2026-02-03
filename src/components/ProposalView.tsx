
import React from 'react';
import { Room, GlobalSettings, EstimateData, Floor } from '../types';
import { Zap, Thermometer, Box, Smartphone, Shield, Music, Power, Apple, Tablet, Lock, Camera, Layout, Star, PlayCircle, Layers, CheckCircle2, ChevronRight, FileText, Download, HardDrive, MapPin, User, Building, Droplets, Waves, Wind, PhoneIcon, Fan, Wifi, Router } from 'lucide-react';
import { generateProposalPDF } from '../../utils/proposalPdfGenerator';

interface Props {
  rooms: Room[];
  floors: Floor[];
  settings: GlobalSettings;
  setSettings: React.Dispatch<React.SetStateAction<GlobalSettings>>;
  estimate: EstimateData | null;
}

interface ProposalFeature {
  id: string;
  title: string;
  description: string;
  icon: any;
  check: (room: Room) => boolean;
}

interface ProposalCategory {
  title: string;
  icon: any;
  color: string;
  features: ProposalFeature[];
}

const PROPOSAL_CATEGORIES: ProposalCategory[] = [
  {
    title: 'Smart Lighting',
    icon: Zap,
    color: 'text-amber-500',
    features: [
      { id: 'dimming', title: 'Smart Dimming', description: 'Smooth brightness control for selected lights to create mood lighting.', icon: Star, check: (r) => r.functions.lighting.enabled && r.functions.lighting.dimming.enabled },
      { id: 'dali', title: 'DALI Precision Lighting', description: 'Advanced control of DALI fixtures including grouping and precise level setting.', icon: Layers, check: (r) => r.functions.lighting.enabled && r.functions.lighting.daliLighting },
      { id: 'scenes', title: 'Lighting Scenes', description: 'Custom presets like "Welcome", "Movie", or "Dinner" activated by a single tap.', icon: Layout, check: (r) => r.functions.lighting.enabled && r.functions.lighting.scenes },
      { id: 'presence', title: 'Presence Lighting', description: 'Automated light activation based on motion or occupancy detection.', icon: Shield, check: (r) => r.functions.lighting.enabled && r.functions.lighting.presenceLighting },
      { id: 'onoff', title: 'On/Off Circuit Control', description: 'Standard smart switching for conventional lighting loads.', icon: Zap, check: (r) => r.functions.lighting.enabled && r.functions.lighting.onOffLighting },
    ]
  },
  {
    title: 'Climate Control (HVAC)',
    icon: Thermometer,
    color: 'text-blue-500',
    features: [
      { id: 'fcu', title: 'FCU Advanced Control', description: 'Complete fan speed and setpoint management for Fan Coil Units.', icon: Thermometer, check: (r) => r.functions.climate.enabled && r.functions.climate.fcuSystem.enabled && r.functions.climate.fcuSystem.quantity > 0 },
      { id: 'underfloor', title: 'Underfloor Heating', description: 'Comfortable, even heating using concealed underfloor systems.', icon: Waves, check: (r) => r.functions.climate.enabled && r.functions.climate.underfloorSystem.enabled && r.functions.climate.underfloorSystem.quantity > 0 },
      { id: 'vrf', title: 'VRF Zone Control', description: 'Direct communication with VRF systems for multi-zone climate management.', icon: Thermometer, check: (r) => r.functions.climate.enabled && r.functions.climate.vrfSystem.enabled && r.functions.climate.vrfSystem.quantity > 0 },
      { id: 'thermo', title: 'Smart Thermostats', description: 'Professional wall interfaces for intuitive local temperature control.', icon: Smartphone, check: (r) => r.functions.panels.enabled && r.functions.panels.thermostats.enabled && r.functions.panels.thermostats.quantity > 0 },
      { id: 'touch_hvac', title: 'Touch Panel HVAC', description: 'Visual climate management directly from wall-mounted touchscreens.', icon: Tablet, check: (r) => r.functions.climate.enabled && r.functions.climate.touchPanelControl },
      { id: 'fresh_air', title: 'Ventilation & Air Quality', description: 'Automated control of fresh air intake, purifiers, and humidification systems.', icon: Wind, check: (r) => r.functions.climate.enabled && (r.functions.climate.freshAir.enabled || r.functions.climate.exhaustFan.enabled || r.functions.climate.airPurifier.enabled || r.functions.climate.humidifier.enabled || r.functions.climate.dehumidifier.enabled) },
    ]
  },
  {
    title: 'Automated Curtains & Blinds',
    icon: Box,
    color: 'text-indigo-500',
      features: [
      { id: 'shading', title: 'Shading Automation', description: 'Motorized control for curtains, roller blinds, and window treatments.', icon: Box, check: (r) => r.functions.curtains.enabled && ((r.functions.curtains.curtainMotors.enabled && r.functions.curtains.curtainMotors.quantity > 0) || (r.functions.curtains.blindMotors.enabled && r.functions.curtains.blindMotors.quantity > 0)) },
      { id: 'group_shading', title: 'Group Control', description: 'Simultaneous control of multiple window treatments across the project.', icon: Layers, check: (r) => r.functions.curtains.enabled && r.functions.curtains.groupControl },
      { id: 'timed_shading', title: 'Conditional Automation', description: 'Timed shading or scene-linked movement (e.g., Close at Sunset).', icon: PlayCircle, check: (r) => r.functions.curtains.enabled && r.functions.curtains.conditionalAutomation },
    ]
  },
  {
    title: 'Control Interfaces',
    icon: Smartphone,
    color: 'text-purple-500',
      features: [
      { id: 'keypads', title: 'Smart Keypads', description: 'Elegant wall buttons for control of lighting, climate, and scenes.', icon: Star, check: (r) => r.functions.panels.enabled && r.functions.panels.keypads.enabled && r.functions.panels.keypads.quantity > 0 },
      { id: 'panels', title: 'Wall Touch Panels', description: 'Centralized high-resolution screens for whole-home automation.', icon: Tablet, check: (r) => r.functions.panels.enabled && r.functions.panels.wallTouchPanels.enabled && r.functions.panels.wallTouchPanels.quantity > 0 },
      { id: 'tablets', title: 'In-Wall Tablets', description: 'In-wall tablets for quick access to lighting, climate, and scenes.', icon: Tablet, check: (r) => r.functions.panels.enabled && r.functions.panels.inWallTablets.enabled && r.functions.panels.inWallTablets.quantity > 0 },
      { id: 'phone', title: 'Smartphone Control', description: 'Secure remote access and control from anywhere in the world.', icon: Smartphone, check: (r) => r.functions.panels.enabled && r.functions.panels.smartphoneControl },
      { id: 'homekit', title: 'HomeKit Integration', description: 'Native Apple Home integration for unified smart home control.', icon: Apple, check: (r) => r.functions.panels.enabled && r.functions.panels.homekitIntegration },
    ]
  },
  {
    title: 'Security & Access',
    icon: Shield,
    color: 'text-red-500',
      features: [
      { id: 'lock', title: 'Smart Door Lock', description: 'Keyless entry and remote access management for main entrance.', icon: Lock, check: (r) => r.functions.security.enabled && r.functions.security.doorLock.enabled },
      { id: 'cctv', title: 'CCTV Surveillance', description: 'High-definition video monitoring for security and peace of mind.', icon: Camera, check: (r) => r.functions.security.enabled && r.functions.security.cameras.enabled },
      { id: 'intercom', title: 'Video Intercom', description: 'Two-way video communication with gate or door entry points.', icon: PhoneIcon, check: (r) => r.functions.security.enabled && r.functions.security.intercom.enabled },
      { id: 'sensors', title: 'Door/Window Sensors', description: 'Perimeter monitoring with door and window contact sensors.', icon: Shield, check: (r) => r.functions.security.enabled && r.functions.security.doorWindowSensors.enabled },
      { id: 'storage', title: 'Video Storage (NVR)', description: 'Local network video recording storage for security cameras.', icon: HardDrive, check: (r) => r.functions.security.enabled && r.functions.security.videoStorage.enabled },
    ]
  },
  {
    title: 'Audio / Video',
    icon: Music,
    color: 'text-rose-500',
    features: [
      { id: 'audio', title: 'Smart Audio Zones', description: 'High-fidelity music playback in selected rooms and areas.', icon: Music, check: (r) => r.functions.audioVideo.enabled && r.functions.audioVideo.multiroom.enabled },
      { id: 'cinema', title: 'Home Cinema', description: 'Dedicated theater experience with integrated AV and scene control.', icon: Layout, check: (r) => r.functions.audioVideo.enabled && r.functions.audioVideo.homeCinema.enabled },
      { id: 'speakers', title: 'Distributed Speakers', description: 'In-ceiling, wall, or standing speakers for room audio coverage.', icon: Music, check: (r) => r.functions.audioVideo.enabled && ((r.functions.audioVideo.speakers || 0) + (r.functions.audioVideo.wallSpeakers || 0) + (r.functions.audioVideo.standingSpeakers || 0)) > 0 },
    ]
  },
  {
    title: 'Special Features',
    icon: Star,
    color: 'text-pink-500',
    features: [
      { id: 'pool', title: 'Pool Automation', description: 'Smart control of pool pumps, lights, and heaters.', icon: Waves, check: (r) => r.functions.specialFunction.enabled && r.functions.specialFunction.poolControl.enabled },
      { id: 'sauna', title: 'Sauna Control', description: 'Remote heating control and monitoring for sauna/steam rooms.', icon: Wind, check: (r) => r.functions.specialFunction.enabled && r.functions.specialFunction.sauna.enabled },
      { id: 'irrigation', title: 'Smart Irrigation', description: 'Automated landscape watering schedules based on weather or time.', icon: Droplets, check: (r) => r.functions.specialFunction.enabled && r.functions.specialFunction.irrigation.enabled },
    ]
  },
  {
    title: 'Standard Electrical',
    icon: Power,
    color: 'text-slate-700',
    features: [
      { id: 'sockets', title: 'Power Sockets', description: 'Standard electrical outlets sized to room requirements.', icon: Power, check: (r) => r.functions.electrical.enabled && r.functions.electrical.sockets > 0 },
      { id: 'switches', title: 'Switches', description: 'Wall switches for local power and lighting control.', icon: Power, check: (r) => r.functions.electrical.enabled && r.functions.electrical.switches > 0 },
      { id: 'unified', title: 'Unified Device Design', description: 'Consistent aesthetic finishes across sockets, keypads, and panels.', icon: CheckCircle2, check: (r) => r.functions.electrical.enabled && r.functions.electrical.unifiedDesign },
    ]
  },
  {
    title: 'Network',
    icon: Wifi,
    color: 'text-emerald-500',
    features: [
      { id: 'access_points', title: 'Access Points', description: 'Optimized Wi‑Fi coverage with ceiling or wall APs.', icon: Wifi, check: (r) => r.functions.network.enabled && r.functions.network.accessPoints.enabled && r.functions.network.accessPoints.quantity > 0 },
      { id: 'switches', title: 'Network Switching', description: 'Centralized network switching for reliable connectivity.', icon: Router, check: (r) => r.functions.network.enabled && r.functions.network.switches.enabled && r.functions.network.switches.quantity > 0 },
      { id: 'routers', title: 'Routers & Gateways', description: 'Core routing and security gateway equipment.', icon: Router, check: (r) => r.functions.network.enabled && r.functions.network.routers.enabled && r.functions.network.routers.quantity > 0 },
      { id: 'data_points', title: 'Ethernet Points', description: 'Hardwired data outlets for stable network devices.', icon: Power, check: (r) => r.functions.network.enabled && r.functions.network.dataPoints > 0 },
    ]
  }
];

export const ProposalView: React.FC<Props> = ({ rooms, floors, settings, setSettings, estimate }) => {
  const isScopeEnabledForCategoryTitle = (title: string) => {
    const scope = settings.projectScope;
    switch (title) {
      case 'Smart Lighting':
        return scope.lightingControl;
      case 'Climate Control (HVAC)':
        return scope.climate;
      case 'Automated Curtains & Blinds':
        return scope.shading;
      case 'Control Interfaces':
        return scope.ui;
      case 'Security & Access':
        return scope.security;
      case 'Audio / Video':
        return scope.audio;
      case 'Network':
        return scope.network;
      case 'Special Features':
        return scope.infrastructure;
      case 'Standard Electrical':
        return scope.sockets;
      default:
        return true;
    }
  };
  
  const handleExport = async () => {
    if (!estimate) {
      alert("Please ensure an estimate is generated before exporting.");
      return;
    }
    await generateProposalPDF(estimate, rooms, floors, settings, PROPOSAL_CATEGORIES);
  };

  return (
    <div className="h-full bg-slate-50 overflow-y-auto">
      <div className="max-w-5xl mx-auto py-12 px-8">
        
        {/* Document Header */}
        <div className="bg-white rounded-[2.5rem] p-12 shadow-sm border border-slate-200 mb-10">
          <div className="flex justify-between items-start mb-10">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-orange-600 rounded-[1.25rem] flex items-center justify-center text-white shadow-xl shadow-orange-600/20">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Smart Home Proposal</h1>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 opacity-60">Design & Itemized functional breakdown</p>
              </div>
            </div>
            <button 
              onClick={handleExport}
              className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-[1.25rem] text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all active:scale-95 shadow-2xl"
            >
              <Download className="w-5 h-5" /> Export Client Proposal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-10 border-t border-slate-100">
             <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2"><User className="w-3.5 h-3.5" /> Client Name</label>
                <input 
                  type="text" 
                  value={settings.clientName} 
                  onChange={(e) => setSettings(prev => ({ ...prev, clientName: e.target.value }))}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3 text-sm font-black text-slate-800 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 focus:bg-white transition-all outline-none"
                  placeholder="e.g. John Doe"
                />
             </div>
             <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> Project Location</label>
                <input 
                  type="text" 
                  value={settings.projectLocation} 
                  onChange={(e) => setSettings(prev => ({ ...prev, projectLocation: e.target.value }))}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3 text-sm font-black text-slate-800 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 focus:bg-white transition-all outline-none"
                  placeholder="e.g. Dubai Marina"
                />
             </div>
             <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2"><Building className="w-3.5 h-3.5" /> Office Address</label>
                <input 
                  type="text" 
                  value={settings.officeAddress} 
                  onChange={(e) => setSettings(prev => ({ ...prev, officeAddress: e.target.value }))}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3 text-sm font-black text-slate-800 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 focus:bg-white transition-all outline-none"
                  placeholder="Your Office Location"
                />
             </div>
          </div>
        </div>

        {/* Categories Loop */}
        <div className="space-y-16">
          {PROPOSAL_CATEGORIES.map((category) => {
            if (!isScopeEnabledForCategoryTitle(category.title)) return null;
            const activeFeatures = category.features.filter(f => rooms.some(r => f.check(r)));
            if (activeFeatures.length === 0) return null;

            return (
              <div key={category.title} className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-slate-200">
                <div className="bg-slate-50 px-10 py-6 border-b border-slate-200 flex items-center gap-4">
                  <div className={`p-3 rounded-xl bg-white shadow-sm ${category.color}`}>
                    <category.icon className="w-6 h-6" />
                  </div>
                  <h2 className="text-xs font-black text-slate-900 uppercase tracking-[0.3em]">{category.title}</h2>
                </div>
                
                <div className="divide-y divide-slate-100">
                  {activeFeatures.map((feature) => {
                    const applicableRooms = rooms.filter(r => feature.check(r));
                    
                    return (
                      <div key={feature.id} className="p-10 hover:bg-slate-50/40 transition-colors group">
                        <div className="flex gap-8">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-slate-50 group-hover:bg-white transition-all border border-slate-100 shrink-0 ${category.color} shadow-sm group-hover:shadow-md`}>
                            <feature.icon className="w-6 h-6" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">{feature.title}</h3>
                            <p className="text-sm text-slate-500 font-medium mb-8 leading-relaxed max-w-3xl">{feature.description}</p>
                            
                            <div>
                              <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2 opacity-60">
                                <ChevronRight className="w-3.5 h-3.5 text-orange-500" /> Functional in following Areas
                              </div>
                              <div className="flex flex-wrap gap-2.5">
                                {applicableRooms.map(room => (
                                  <span key={room.id} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-200/50 hover:bg-slate-200 transition-colors">
                                    {room.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="mt-20 text-center pb-20">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] italic opacity-40">Estimation engine verified functional configuration v2.4</p>
        </div>
      </div>
    </div>
  );
};

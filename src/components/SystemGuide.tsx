import React from 'react';
import { BookOpen, Zap, Thermometer, Box, Music, Smartphone, Shield, Wifi, Power, Layers, Cable, Info, CheckCircle2 } from 'lucide-react';

// Fix: Making children optional to satisfy TypeScript compiler when used in JSX with nested elements
const Section = ({ title, icon: Icon, children }: { title: string; icon: any; children?: React.ReactNode }) => (
  <div className="mb-12 scroll-mt-24" id={title.toLowerCase().replace(/\s+/g, '-')}>
    <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-4">
      <div className="p-2.5 bg-slate-100 rounded-xl text-slate-800">
        <Icon className="w-6 h-6" />
      </div>
      <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">{title}</h2>
    </div>
    <div className="space-y-6 text-slate-600 leading-relaxed">
      {children}
    </div>
  </div>
);

const Formula = ({ label, code }: { label: string; code: string }) => (
  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 my-4">
    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{label}</div>
    <div className="font-mono text-sm text-indigo-600 font-bold bg-white px-3 py-2 rounded-lg border border-slate-100 shadow-sm">
      {code}
    </div>
  </div>
);

// Fix: Making children optional to satisfy TypeScript compiler when used in JSX with nested elements
const ProTip = ({ children }: { children?: React.ReactNode }) => (
  <div className="flex gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800 font-medium italic">
    <Info className="w-5 h-5 shrink-0 text-blue-500" />
    <p>{children}</p>
  </div>
);

export const SystemGuide: React.FC = () => {
  return (
    <div className="h-full bg-white flex overflow-hidden">
      {/* Table of Contents Sidebar */}
      <div className="w-64 border-r border-slate-100 p-8 hidden lg:block bg-slate-50/30 overflow-y-auto">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Handbook Index</h3>
        <nav className="space-y-1">
          {['Core Infrastructure', 'Lighting Control', 'Smart Climate', 'Automated Shading', 'User Interfaces', 'Sensors & Security', 'Audio & Video', 'Network & Wi-Fi', 'Electrical Fittings'].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="block px-3 py-2 text-xs font-bold text-slate-500 hover:text-blue-600 hover:bg-white rounded-lg transition-all"
            >
              {item}
            </a>
          ))}
        </nav>
      </div>

      {/* Main Document Content */}
      <div className="flex-1 overflow-y-auto p-8 lg:p-16 max-w-4xl mx-auto scroll-smooth">
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">System Logic Handbook</h1>
              <p className="text-slate-500 font-medium">Technical documentation for automated estimation algorithms.</p>
            </div>
          </div>
          <ProTip>
            This handbook explains the math used to generate your Bill of Materials. Quantities are automatically updated when you modify room floor areas or toggle functions in the Plan Rooms tab.
          </ProTip>
        </div>

        <Section title="Core Infrastructure" icon={Layers}>
          <p>The system infrastructure supports the entire automation bus. We calculate requirements based on total device count and physical distance.</p>
          
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800">1. System Power Supply (PSU)</h4>
            <p>Every KNX device consumes roughly 10mA of bus current. We aggregate all actuators, keypads, and sensors to determine total current draw.</p>
            <Formula label="PSU Quantity" code="Total_Current = Total_KNX_Devices × 10mA; Qty = ceil(Total_Current / Selected_PSU_mA)" />
            
            <h4 className="font-bold text-slate-800">2. KNX Bus Cabling</h4>
            <p>We estimate cabling based on a "daisy-chain" topology with an average of 15 meters between devices.</p>
            <Formula label="Cable Estimation" code="Total_Meters = Total_KNX_Devices × 15m; Rolls = ceil(Total_Meters / Roll_Size)" />
          </div>
        </Section>

        <Section title="Lighting Control" icon={Zap}>
          <p>Lighting is split into three control methods based on the "DALI Globally" setting and individual room configurations.</p>
          
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800">1. Relay Actuators (On/Off)</h4>
            <p>Calculated based on floor area using the <code>lightGroupAreaFactor</code> (Default: 1 group per 15m²).</p>
            <Formula label="Relay Channels" code="Channels = ceil(Room_Area / Area_Factor); Units = ceil(Total_Channels / Device_Channels)" />
            
            <h4 className="font-bold text-slate-800">2. DALI Gateway</h4>
            <p>DALI fixtures are high-density. We use a safety headroom (typically 20%) to prevent bus saturation.</p>
            <Formula label="DALI Logic" code="Safe_Limit = 64 × 0.8; Gateways = ceil(Total_Fixtures / Safe_Limit)" />
          </div>
        </Section>

        <Section title="Smart Climate" icon={Thermometer}>
          <p>Climate logic handles diverse HVAC systems including Fan Coil Units (FCU) and Underfloor Heating (Valves).</p>
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800">1. HVAC Zones</h4>
            <p>One zone represents one primary heating/cooling unit. Every zone requires one actuator channel and usually one thermostat interface.</p>
            <Formula label="Climate Units" code="Units = Total_Zones (Room-by-Room Sum)" />
            <ProTip>If "Combine Thermostats" is enabled in settings, the system will use Integrated Keypads instead of dedicated thermostats to reduce wall clutter.</ProTip>
          </div>
        </Section>

        <Section title="Automated Shading" icon={Box}>
          <p>Window treatments are counted individually for Blinds and Curtains.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800">1. Motor Control</h4>
            <p>Each motor requires two polarity-reversed relay channels for Up/Down movement.</p>
            <Formula label="Shading Channels" code="Required_Channels = Total_Motors × 2; Units = ceil(Required_Channels / Device_Total_Relays)" />
          </div>
        </Section>

        <Section title="User Interfaces" icon={Smartphone}>
          <p>Interfaces are the primary human interaction point. We calculate Wall Keypads and Central Touch Panels.</p>
          <Formula label="Wall Keypads" code="Qty = sum(Room_Keypads); Min 1 per functional room." />
          <ProTip>The "Integrated Wall Keypad" type is used when the project standard combines Lighting, Shading, and HVAC control into a single multi-function switch.</ProTip>
        </Section>

        <Section title="Sensors & Security" icon={Shield}>
          <p>Motion tracking and perimeter security requirements.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800">1. Presence Sensors</h4>
            <p>Calculated based on ceiling coverage. Default coverage is 40m² per sensor.</p>
            <Formula label="Sensor Density" code="Qty = ceil(Room_Area / 40m²)" />
            
            <h4 className="font-bold text-slate-800">2. Security Binary Inputs</h4>
            <p>Monitoring window and door contacts requires binary inputs. We assume 4 contacts per interface module.</p>
            <Formula label="Security Points" code="Units = ceil(Total_Window_Contacts / 4)" />
          </div>
        </Section>

        <Section title="Audio & Video" icon={Music}>
          <p>Multi-room audio is calculated by Zone and Speaker type.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800">1. Audio Amplifiers</h4>
            <p>We provide one discrete amplifier channel per enabled Audio Zone.</p>
            
            <h4 className="font-bold text-slate-800">2. Speaker Quantities</h4>
            <p>Speaker counts are a direct sum of the types specified in the Room Plan:</p>
            <ul className="list-disc pl-6 space-y-2 text-sm">
              <li><strong>Ceiling Speakers</strong>: Ideal for background music.</li>
              <li><strong>Wall Mounted</strong>: Used for surround sound or small rooms.</li>
              <li><strong>Standing Speakers</strong>: High-fidelity floor units.</li>
            </ul>
            <Formula label="Speaker Sum" code="Total = sum(Ceiling) + sum(Wall) + sum(Standing)" />
          </div>
        </Section>

        <Section title="Network & Wi-Fi" icon={Wifi}>
          <p>Network infrastructure is the backbone of the modern smart home.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800">1. Access Points (APs)</h4>
            <p>Wireless coverage is estimated at 80m² per AP, considering wall attenuation.</p>
            <Formula label="Wi-Fi Coverage" code="Qty = ceil(Total_Project_Area / 80m²)" />
            
            <h4 className="font-bold text-slate-800">2. Ethernet Cabling</h4>
            <p>Structured cabling estimate uses a "Star" topology with a 35m average run per data point.</p>
            <Formula label="Network Cable" code="Total_Meters = Total_Data_Points × 35m; Rolls = ceil(Total_Meters / 305m)" />
          </div>
        </Section>

        <Section title="Electrical Fittings" icon={Power}>
          <p>Fittings include the aesthetic end-points like sockets and standard switches.</p>
          <Formula label="Socket Density" code="Qty = max(2, ceil(Room_Area × 0.2))" />
          <ProTip>Socket density can be adjusted in the "System Logic" tab for specific room templates (e.g., Kitchens require higher density than Corridors).</ProTip>
        </Section>

        <div className="mt-20 pt-10 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-400">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span className="text-sm font-medium italic">All logic verified for v1.2 Release</span>
          </div>
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">© SmartHome Estimator AI Documentation</p>
        </div>
      </div>
    </div>
  );
};

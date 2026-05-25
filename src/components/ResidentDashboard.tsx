import React, { useState } from 'react';
import { 
  User, CheckCircle, Bell, AlertTriangle, Calendar, Clock, Phone, Mail, 
  MessageSquare, ChevronRight, HelpCircle, Download, Recycle
} from 'lucide-react';
import { ResidentProfile, WardZone, ProximityAlert } from '../types';

interface ResidentDashboardProps {
  resident: ResidentProfile;
  ward: WardZone;
  distance: number;
  direction: 'approaching' | 'receding' | 'stationary';
  isMuted: boolean;
  onToggleMute: () => void;
  alerts: ProximityAlert[];
  onTestChime: () => void;
  onClearAlerts: () => void;
  onSubmitTicketClick: () => void;
}

export default function ResidentDashboard({
  resident,
  ward,
  distance,
  direction,
  isMuted,
  onToggleMute,
  alerts,
  onTestChime,
  onClearAlerts,
  onSubmitTicketClick,
}: ResidentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'schedule' | 'alerts' | 'segregation'>('schedule');

  // Determine direction visual badges
  const getDirectionBadge = () => {
    switch (direction) {
      case 'approaching':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-ping"></span>
            APPROACHING NEIGHBORHOOD
          </span>
        );
      case 'receding':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            MOVING AWAY
          </span>
        );
      case 'stationary':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            STATIONARY / COLLECTING
          </span>
        );
    }
  };

  // Pre-configured segregation guide
  const SEGREGATION_ITEMS = [
    { type: 'Wet Waste (Organic)', color: 'border-emerald-500 text-emerald-700 bg-emerald-50/50', icon: '🍏', items: ['Kitchen Waste', 'Fruit peels', 'Cooked food scraps', 'Egg shells', 'Tea bags', 'Flowers/leaves'] },
    { type: 'Dry Waste (Recyclable)', color: 'border-blue-500 text-blue-700 bg-blue-50/50', icon: '📦', items: ['Plastics bottles', 'Cardboard box', 'Paper/newsprints', 'Metals cans', 'Glass jars', 'Tetrapaks'] },
    { type: 'Reject / Sanitary Waste', color: 'border-rose-500 text-rose-700 bg-rose-50/50', icon: '🩹', items: ['Diapers', 'Sanitary napkins', 'Bandages', 'Soiled cotton', 'Expired medicines', 'Used syringes (secured)'] }
  ];

  return (
    <div className="flex flex-col gap-4" id="resident-dashboard-panel">
      {/* Resident Profile BBMP ID Header Card */}
      <div className="bg-slate-900 text-white rounded p-4.5 shadow-sm border border-slate-800 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 z-10 relative">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded bg-slate-800 border border-slate-700 flex items-center justify-center text-xs shadow-inner text-emerald-400 font-bold font-mono">
              BBMP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight">{resident.name}</span>
                <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-50/20 text-emerald-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-emerald-500/30">
                  <CheckCircle className="w-3 h-3 stroke-[2.5]" /> Verified Citizen
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{resident.address}</p>
              <p className="text-[9px] text-slate-500 tracking-wider font-mono mt-1 uppercase">
                RESIDENT ID: <span className="text-emerald-400 font-bold">{resident.bbmpId}</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 p-2.5 rounded flex flex-col gap-0.5 sm:text-right">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Wards Zone Assigned</span>
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {ward.name} <span className="font-mono text-[10px] text-emerald-400">({ward.id})</span>
            </span>
            <span className="text-[10px] text-slate-400">{ward.governingBody}</span>
          </div>
        </div>
      </div>

      {/* Citizen Interactive Help Tip */}
      <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3 rounded-r shadow-xs text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex-1">
          <span className="font-extrabold uppercase tracking-wide text-[9px] text-emerald-800 block">💡 CITIZEN SIMULATOR NOTE</span>
          <p className="mt-0.5 font-medium leading-normal text-[11px] text-emerald-900">
            Click anywhere on the map simulator to <strong>relocate your residence coordinate</strong>. To test how the 500m proximity sound alerts play out, tap the <strong>🚛 Driver</strong> lock in the top header and start the vehicle simulation!
          </p>
        </div>
      </div>

      {/* Proximity Quick Alarm Panel */}
      <div className={`p-4 rounded border transition-all duration-300 ${
        distance <= 500 && direction === 'approaching'
          ? 'bg-amber-50 border-amber-200 shadow-sm animate-pulse'
          : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded flex items-center justify-center ${
              distance <= 500 && direction === 'approaching'
                ? 'bg-amber-500 text-white animate-bounce'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}>
              <Bell className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-tight text-slate-800">
                Proximity Smart Alert Engine
              </h4>
              <p className="text-xs text-slate-500">
                Sounds warning chime when loader vehicle is within 500m &amp; closing in
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onTestChime}
              className="text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded border border-slate-300 transition-colors cursor-pointer uppercase tracking-wider"
            >
              🔊 Test Chime
            </button>
            <button
              onClick={onToggleMute}
              className={`text-[11px] font-bold px-3 py-1.5 rounded border transition-all cursor-pointer uppercase tracking-wider ${
                isMuted
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-emerald-700 border-emerald-800 text-white'
              }`}
            >
              {isMuted ? '🔇 Alerts Muted' : '🔊 Alerts Active'}
            </button>
          </div>
        </div>

        {/* Realtime Distance Bar & Trend */}
        <div className="mt-4 border-t border-slate-200 pt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex justify-between items-baseline mb-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Van Approach Track</span>
              <span className="text-xs font-mono font-black text-slate-800">
                {distance} meters / 500m alert zone
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 border border-slate-200 rounded overflow-hidden">
              <div 
                className={`h-full rounded-sm transition-all duration-500 ${
                  distance <= 500 
                    ? 'bg-amber-500' 
                    : distance < 1000 
                      ? 'bg-emerald-500'
                      : 'bg-slate-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, (1 - distance / 2000) * 100))}%` }}
              ></div>
            </div>
          </div>
          <div className="flex flex-col justify-center sm:text-right shrink-0">
            <span className="text-[9px] text-slate-400 font-mono tracking-widest font-bold">TREND STATUS</span>
            <div className="mt-1">{getDirectionBadge()}</div>
          </div>
        </div>
      </div>

      {/* Tabs View (Schedule, Segregation, Alerts logs) */}
      <div className="bg-white rounded border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-200 bg-slate-50/50 p-1">
          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded transition-colors cursor-pointer uppercase tracking-wider ${
              activeTab === 'schedule'
                ? 'bg-white text-slate-800 shadow-sm border border-slate-300'
                : 'text-slate-500 hover:text-slate-850 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Collection Schedule
          </button>
          <button
            onClick={() => setActiveTab('segregation')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded transition-colors cursor-pointer uppercase tracking-wider ${
              activeTab === 'segregation'
                ? 'bg-white text-slate-800 shadow-sm border border-slate-300'
                : 'text-slate-500 hover:text-slate-850 hover:bg-slate-100'
            }`}
          >
            <Recycle className="w-3.5 h-3.5" />
            Segregation Guide
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded transition-colors cursor-pointer relative uppercase tracking-wider ${
              activeTab === 'alerts'
                ? 'bg-white text-slate-800 shadow-sm border border-slate-300'
                : 'text-slate-500 hover:text-slate-850 hover:bg-slate-100'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            Logged Alerts
            {alerts.length > 0 && (
              <span className="absolute right-2 top-2.5 bg-amber-600 text-white font-mono text-[9px] w-4.5 h-4.5 rounded flex items-center justify-center font-bold border border-amber-500">
                {alerts.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab Contents: Schedule */}
        {activeTab === 'schedule' && (
          <div className="p-4 flex flex-col gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded p-3 flex items-start gap-2 text-xs text-slate-600">
              <Clock className="w-4.5 h-4.5 text-emerald-800 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold uppercase tracking-wider text-slate-800">Assigned Delivery Doorbell Slot</span>
                <p className="mt-1 leading-normal">The collection operations start around <strong className="text-slate-900">{ward.timing}</strong> in your block. Standard routing pattern is followed daily unless unforeseen mechanical breakdowns happen.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Daily Wet Waste */}
              <div className="border border-emerald-200 rounded p-3.5 bg-emerald-50/20 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-lg">🍏</span>
                    <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Wet Waste</h5>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">Kitchen food items, veggie scraps, and perishable organic waste.</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-emerald-200">
                  <span className="text-[9px] text-emerald-700 font-bold uppercase tracking-wider block mb-0.5">DAYS ACTIVE</span>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-350 px-2 py-0.5 rounded inline-block">
                    DAILY
                  </span>
                </div>
              </div>

              {/* Dry Waste */}
              <div className="border border-indigo-200 rounded p-3.5 bg-indigo-50/20 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-lg">📦</span>
                    <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Dry Recyclables</h5>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">Clean plastic, cardboards bags, paper covers, metals, and glass plates.</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-indigo-200">
                  <span className="text-[9px] text-indigo-700 font-bold uppercase tracking-wider block mb-1">DAYS ACTIVE</span>
                  <div className="flex flex-wrap gap-1">
                    {ward.dryDays.map((d, i) => (
                      <span key={i} className="text-[10px] font-bold text-indigo-800 bg-indigo-100 border border-indigo-200 px-2 py-0.5 rounded">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sanitary Waste */}
              <div className="border border-rose-200 rounded p-3.5 bg-rose-50/20 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-lg">🩹</span>
                    <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Sanitary/Reject</h5>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">Secured medical diapers, syringes wrapped separately, sanitizers, bandages.</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-rose-200">
                  <span className="text-[9px] text-rose-700 font-bold uppercase tracking-wider block mb-1">DAYS ACTIVE</span>
                  <div className="flex flex-wrap gap-1">
                    {ward.sanitaryDays.map((d, i) => (
                      <span key={i} className="text-[10px] font-bold text-rose-800 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Contents: Segregation Guide */}
        {activeTab === 'segregation' && (
          <div className="p-4 flex flex-col gap-3">
            <h5 className="font-bold text-slate-800 text-[11px] uppercase tracking-widest mb-1">
              🟢 BBMP Mandatory 3-Way Waste Segregation Rule
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SEGREGATION_ITEMS.map((cat, idx) => (
                <div key={idx} className={`border rounded p-3 flex flex-col ${cat.color} border-slate-200 shadow-xs`}>
                  <div className="flex items-center gap-1.5 mb-2 font-bold text-xs uppercase tracking-wide text-slate-800">
                    <span className="text-lg">{cat.icon}</span>
                    <span>{cat.type}</span>
                  </div>
                  <ul className="text-[11px] flex flex-col gap-1 list-disc list-inside text-slate-600 font-semibold">
                    {cat.items.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded p-3 mt-1 text-[11px] text-amber-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Under BBMP Bylaws:</strong> Mixing dry/wet/sanitary wastes is a punishable offence. Ward marshals have authorization to reject unsegregated waste bins and issue spot fines starting from ₹500.
              </span>
            </div>
          </div>
        )}

        {/* Tab Contents: Alerts Log */}
        {activeTab === 'alerts' && (
          <div className="p-4 flex flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">History of proximity warnings triggered</span>
              {alerts.length > 0 && (
                <button
                  onClick={onClearAlerts}
                  className="text-[10px] text-amber-700 font-bold uppercase hover:underline"
                >
                  Clear history
                </button>
              )}
            </div>

            {alerts.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded p-6 text-center text-slate-400 text-xs font-semibold">
                No automatic alerts logged yet. The van has not crossed the 500m proximity line or is stationary.
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                {alerts.map((al) => (
                  <div key={al.id} className="bg-slate-50 border border-slate-200 rounded p-2.5 flex items-start justify-between gap-3 text-xs">
                    <div className="flex gap-2">
                      <span className="text-base">🚨</span>
                      <div>
                        <p className="font-bold text-slate-800 leading-normal">{al.message}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{al.timestamp}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono bg-amber-50 border border-amber-250 text-amber-800 px-1.5 py-0.5 rounded uppercase font-bold shrink-0">
                      {al.distanceMeter}m away
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ward Support Helpline Support Panel */}
      <div className="bg-emerald-50 border border-emerald-200 rounded p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-emerald-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-emerald-800" />
            BBMP Ward Helpline &amp; Escalation Desk
          </h4>
          <p className="text-xs text-emerald-800 mt-0.5 font-medium">
            Van broken down, late, or irregular pattern? Report an incident directly to your Supervisor.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-[11px] text-slate-600">
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400 font-semibold" />
              Supervisor: <strong>{ward.supervisorName}</strong>
            </span>
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              Direct Call: <strong className="text-emerald-800">{ward.supervisorPhone}</strong>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onSubmitTicketClick}
            className="w-full sm:w-auto text-[11px] font-bold bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2.5 rounded shadow cursor-pointer transition-colors text-center uppercase tracking-wider"
          >
            File Escalation Ticket
          </button>
        </div>
      </div>
    </div>
  );
}

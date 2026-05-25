import React from 'react';
import { 
  Play, Pause, FastForward, CheckCircle, SkipForward, AlertTriangle, 
  Settings, Truck, Activity, ListChecks, Recycle, Sparkles 
} from 'lucide-react';
import { Coordinate, Checkpoint, WardZone, VanState } from '../types';

interface DriverControlsProps {
  ward: WardZone;
  vanState: VanState;
  onToggleMove: () => void;
  onSetSpeed: (speed: number) => void;
  onOptimizeRoute: () => void;
  isOptimized: boolean;
  checkpoints: Checkpoint[];
  onSetCheckpointStatus: (id: string, status: 'collected' | 'skipped' | 'pending', skipReason?: string) => void;
  onResetRoute: () => void;
}

export default function DriverControls({
  ward,
  vanState,
  onToggleMove,
  onSetSpeed,
  onOptimizeRoute,
  isOptimized,
  checkpoints,
  onSetCheckpointStatus,
  onResetRoute,
}: DriverControlsProps) {

  // Skip reasons list
  const SKIP_REASONS = [
    "Resident Absent",
    "Locked Gate",
    "Mixed (Unsegregated) Waste",
    "Commercial Address",
    "No Waste Generated"
  ];

  const totalCheckpoints = checkpoints.length;
  const completedCheckpoints = checkpoints.filter(c => c.status === 'collected').length;
  const skippedCheckpoints = checkpoints.filter(c => c.status === 'skipped').length;
  const percentDone = totalCheckpoints > 0 ? Math.round((completedCheckpoints / totalCheckpoints) * 100) : 0;

  return (
    <div className="flex flex-col gap-4" id="driver-controls-panel">
      {/* Simulation Operations Deck */}
      <div className="bg-white rounded border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-700" />
            Active Van Simulation Deck
          </h4>
          <span className="font-mono text-[9px] bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 text-emerald-800 font-bold">
            CONTROLLER BOARD v2.0
          </span>
        </div>

        {/* Play Pause and Speed Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 p-3 rounded">
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleMove}
              className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-4 py-2 rounded cursor-pointer transition-all ${
                vanState.isMoving
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-emerald-700 hover:bg-emerald-600 text-white'
              }`}
            >
              {vanState.isMoving ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  Pause Van
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run Van Route
                </>
              )}
            </button>

            <button
              onClick={onResetRoute}
              className="text-[11px] font-bold uppercase tracking-wider bg-white text-slate-700 hover:bg-slate-50 px-3 py-2 rounded border border-slate-300 transition-colors cursor-pointer"
            >
              Reset Route
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mr-1">Speed Dial:</span>
            {[1, 2, 5].map((multiplier) => {
              const currentMultiplierSelected = vanState.speedKmh === multiplier * 4;
              return (
                <button
                  key={multiplier}
                  onClick={() => onSetSpeed(multiplier * 4)}
                  className={`text-xs font-mono font-bold px-2.5 py-1 rounded transition-all cursor-pointer uppercase ${
                    currentMultiplierSelected
                      ? 'bg-amber-600 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-300'
                  }`}
                >
                  {multiplier}x
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Vector Routing Tracker details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-50 rounded p-2.5 border border-slate-200 flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Speed Multiplier</span>
            <span className="text-xs font-black text-slate-900 font-mono">
              {vanState.speedKmh} km/h
            </span>
          </div>
          <div className="bg-slate-50 rounded p-2.5 border border-slate-200 flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Active Waypoint</span>
            <span className="text-xs font-black text-slate-900 font-mono">
              Node #{vanState.currentNodeIndex + 1}
            </span>
          </div>
          <div className="bg-slate-50 rounded p-2.5 border border-slate-200 flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">WET WASTE bin</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs font-black text-slate-905 font-mono">{vanState.capacityWet}%</span>
              <div className="w-12 h-2 bg-slate-200 rounded overflow-hidden border border-slate-300">
                <div 
                  className={`h-full ${vanState.capacityWet >= 90 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-700'}`} 
                  style={{ width: `${vanState.capacityWet}%` }}
                ></div>
              </div>
            </div>
          </div>
          <div className="bg-slate-50 rounded p-2.5 border border-slate-200 flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">DRY WASTE bin</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs font-black text-slate-905 font-mono">{vanState.capacityDry}%</span>
              <div className="w-12 h-2 bg-slate-200 rounded overflow-hidden border border-slate-300">
                <div 
                  className={`h-full ${vanState.capacityDry >= 90 ? 'bg-amber-500 animate-pulse' : 'bg-indigo-700'}`} 
                  style={{ width: `${vanState.capacityDry}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {vanState.capacityWet >= 90 || vanState.capacityDry >= 90 ? (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-3 text-xs flex items-start gap-2 animate-pulse">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Van Capacity Warning triggered!</strong> Dump body is reaching full limit. Schedule a secondary dump transfer operation at the local BBMP wet/dry collection park soon.
            </div>
          </div>
        ) : null}
      </div>

      {/* BBMP Route Sequence Optimizer */}
      <div className="bg-white rounded border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-800" />
              BBMP Eco-Route Optimizer
            </h4>
            <p className="text-xs text-slate-500">
              Generates energy-efficient driving sequence based on street layout and current collection bins.
            </p>
          </div>
          <button
            onClick={onOptimizeRoute}
            disabled={isOptimized}
            className={`text-[11px] font-bold uppercase tracking-wider px-3 py-2 rounded border shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer ${
              isOptimized
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-800'
            }`}
          >
            {isOptimized ? (
              <>
                <CheckCircle className="w-3.5 h-3.5" />
                Optimized ✔
              </>
            ) : (
              <>
                <Settings className="w-3.5 h-3.5" />
                Optimize Route
              </>
            )}
          </button>
        </div>

        {isOptimized && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded p-3 text-xs flex items-center justify-between gap-3">
            <span>
              ⚡ <strong>Route optimization complete!</strong> Sorting order updated: Prioritized narrow street pockets first to reduce backing maneuvers. Estimated eco energy saved: <strong>14.2%</strong>.
            </span>
          </div>
        )}
      </div>

      {/* Residences Checklist & Tracker */}
      <div className="bg-white rounded border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <ListChecks className="w-4 h-4 text-emerald-700" />
            Household Ward Checklist ({completedCheckpoints}/{totalCheckpoints})
          </h4>
          <span className="font-mono text-[10px] text-slate-500 font-bold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
            {percentDone}% Complete
          </span>
        </div>

        <div className="w-full h-2 bg-slate-100 border border-slate-200 rounded overflow-hidden">
          <div 
            className="h-full bg-emerald-700 transition-all duration-300"
            style={{ width: `${percentDone}%` }}
          ></div>
        </div>

        {/* Checkpoint Table Grid */}
        <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
          {checkpoints.map((p, index) => {
            const isHomeResidentMatch = p.householdId.startsWith('BBMP-RES');
            return (
              <div 
                key={p.id}
                className={`border rounded p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                  p.status === 'collected'
                    ? 'bg-emerald-50/25 border-emerald-200'
                    : p.status === 'skipped'
                      ? 'bg-rose-50/20 border-rose-200'
                      : isHomeResidentMatch
                        ? 'bg-amber-50/25 border-amber-250'
                        : 'bg-slate-50/40 border-slate-200'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="text-xs font-bold font-mono text-slate-400 mt-0.5">
                    {index + 1}.
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-800 text-xs uppercase tracking-wide">
                        {p.name}
                      </span>
                      {isHomeResidentMatch && (
                        <span className="text-[9px] bg-amber-500/15 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                          RESIDENT PROFILE POINT
                        </span>
                      )}
                    </div>
                    <p className="text-[9px] text-slate-400 font-mono mt-0.5 uppercase">
                      ID: <span className="font-bold text-slate-600">{p.householdId}</span>
                    </p>
                    {p.status === 'skipped' && p.skipReason && (
                      <p className="text-[10px] text-rose-700 font-bold mt-1 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded inline-block uppercase tracking-wider">
                        ⚠️ SKIPPED: {p.skipReason}
                      </p>
                    )}
                  </div>
                </div>

                {/* Checklist Action Buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onSetCheckpointStatus(p.id, 'collected')}
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded transition-colors cursor-pointer ${
                      p.status === 'collected'
                        ? 'bg-emerald-700 text-white border border-emerald-800'
                        : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-300'
                    }`}
                  >
                    ✔ Handed Over
                  </button>

                  {/* Dropdown triggers skipped status with selectable reason */}
                  <div className="relative group">
                    <button
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded transition-colors cursor-pointer flex items-center gap-0.5 ${
                        p.status === 'skipped'
                          ? 'bg-rose-600 text-white border border-rose-700'
                          : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-300'
                      }`}
                    >
                      ❌ Skip ▾
                    </button>
                    {/* Hover dropdown mechanism */}
                    <div className="absolute right-0 bottom-full mb-1 bg-white border border-slate-300 rounded shadow-lg p-1 shrink-0 z-30 hidden group-hover:block hover:block min-w-44">
                      {SKIP_REASONS.map((r) => (
                        <button
                          key={r}
                          onClick={() => onSetCheckpointStatus(p.id, 'skipped', r)}
                          className="w-full text-left text-[9px] uppercase tracking-wider hover:bg-slate-50 px-2.5 py-1.5 rounded text-slate-700 font-bold block"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => onSetCheckpointStatus(p.id, 'pending')}
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded transition-colors cursor-pointer ${
                      p.status === 'pending'
                        ? 'bg-slate-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-300'
                    }`}
                  >
                    Reset
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

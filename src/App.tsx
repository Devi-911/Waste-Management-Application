/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Truck, ShieldCheck, HelpCircle, Activity, Landmark, MapPin, 
  LogOut, CheckCircle, Smartphone, AlertCircle, Sparkles, UserCheck, Trash2, Map, Star
} from 'lucide-react';
import { Coordinate, Checkpoint, WardZone, ResidentProfile, VanState, SupportTicket, ProximityAlert } from './types';
import { BANGALORE_WARDS, SEEDED_RESIDENTS, WARD_ROUTES, SEEDED_TICKETS, calculateDistanceMeter, canvasToGps } from './data';
import MapSimulator from './components/MapSimulator';
import ResidentDashboard from './components/ResidentDashboard';
import DriverControls from './components/DriverControls';
import TicketPanel from './components/TicketPanel';

// Sound synthesis function using Web Audio API (bell chimes / alerts)
function playAlertChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    const playBell = (time: number, freq: number, duration: number, volume: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      
      // Cozy decay envelope
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(time);
      osc.stop(time + duration);
    };

    const now = ctx.currentTime;
    playBell(now, 830, 0.45, 0.15); // E5 note
    playBell(now + 0.15, 1109, 0.65, 0.12); // C#6 note
  } catch (error) {
    console.warn("Dynamic Audio Chime not supported or blocked by browser gesture constraints:", error);
  }
}

export default function App() {
  // Authentication & Zone verification status
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [bbmpId, setBbmpId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [currentUser, setCurrentUser] = useState<ResidentProfile | null>(null);
  const [currentWard, setCurrentWard] = useState<WardZone>(BANGALORE_WARDS.W151);
  const [currentRole, setCurrentRole] = useState<'resident' | 'driver'>('resident');

  // Simulation parameters
  const [vanIsMoving, setVanIsMoving] = useState(true);
  const [vanSpeedKmh, setVanSpeedKmh] = useState(4); // Simulated speed: 4 (1x), 8 (2x), 20 (5x)
  const [activeRouteId, setActiveRouteId] = useState('R151');
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0);
  const [pathProgress, setPathProgress] = useState(0.0);
  const [vanAngle, setVanAngle] = useState(0);
  const [isOptimized, setIsOptimized] = useState(false);

  // Live coordinates state
  const [vanCoordinate, setVanCoordinate] = useState<Coordinate>({ x: 100, y: 200, lat: 12.9392, lng: 77.6184 });
  const [residentLocation, setResidentLocation] = useState<Coordinate>({ x: 420, y: 350, lat: 12.93408, lng: 77.62416 });
  const [distanceTrend, setDistanceTrend] = useState<'approaching' | 'receding' | 'stationary'>('stationary');

  // Interactive dynamic lists
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>(SEEDED_TICKETS);
  const [alerts, setAlerts] = useState<ProximityAlert[]>([]);
  const [isMuted, setIsMuted] = useState(false);

  // Panels visibility
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [testNotification, setTestNotification] = useState<string | null>(null);

  // Bins Load capacity
  const [capacityWet, setCapacityWet] = useState(25);
  const [capacityDry, setCapacityDry] = useState(15);

  // Distance tracking registers for movement trends list
  const prevDistanceRef = useRef<number>(9999);
  const lastAlertTimeRef = useRef<number>(0);

  // Re-seed path nodes and checkpoints whenever Ward changes
  useEffect(() => {
    const route = WARD_ROUTES[currentWard.id];
    if (route) {
      setActiveRouteId(route.id);
      setCheckpoints(JSON.parse(JSON.stringify(route.checkpoints)));
      if (route.points.length > 0) {
        setVanCoordinate(route.points[0]);
        setCurrentNodeIndex(0);
        setPathProgress(0);
        prevDistanceRef.current = calculateDistanceMeter(route.points[0], residentLocation);
      }
    }
    // Set matching default resident location of that ward if appropriate
    const defaultRes = Object.values(SEEDED_RESIDENTS).find(r => r.wardId === currentWard.id);
    if (defaultRes && currentRole === 'resident') {
      setResidentLocation(defaultRes.location);
    } else {
      // General map coordinates default
      const centerMap: Record<string, Coordinate> = {
        W151: { x: 420, y: 350, lat: 12.93408, lng: 77.62416 },
        W174: { x: 620, y: 480, lat: 12.91212, lng: 77.64086 },
        W112: { x: 310, y: 520, lat: 12.96108, lng: 77.63508 },
        W080: { x: 810, y: 250, lat: 13.0071, lng: 77.57378 },
        W149: { x: 500, y: 650, lat: 12.9258, lng: 77.5908 },
      };
      setResidentLocation(centerMap[currentWard.id] || centerMap.W151);
    }
    setAlerts([]);
    setIsOptimized(false);
  }, [currentWard, isLoggedIn]);

  // Simulation Clock Engine loop
  useEffect(() => {
    let interval: any;
    if (vanIsMoving && isLoggedIn) {
      interval = setInterval(() => {
        const route = WARD_ROUTES[currentWard.id];
        if (!route || route.points.length < 2) return;

        const points = route.points;
        const nextIndex = (currentNodeIndex + 1) % points.length;
        
        const currentPt = points[currentNodeIndex];
        const nextPt = points[nextIndex];

        // Increment calculation depending on van speed
        // Speed 4km/h is ~0.02 step increment, Speed 20km/h is 0.1 step
        const step = (vanSpeedKmh / 20) * 0.04;
        const newProgress = pathProgress + step;

        if (newProgress >= 1) {
          setPathProgress(0);
          setCurrentNodeIndex(nextIndex);
          setVanCoordinate(nextPt);
        } else {
          setPathProgress(newProgress);
          const interpX = Math.round(currentPt.x + (nextPt.x - currentPt.x) * newProgress);
          const interpY = Math.round(currentPt.y + (nextPt.y - currentPt.y) * newProgress);
          
          const gpsCoord = canvasToGps(interpX, interpY, currentWard.id);
          setVanCoordinate(gpsCoord);

          // Calculate visual vehicle rotational angle
          const dx = nextPt.x - currentPt.x;
          const dy = nextPt.y - currentPt.y;
          const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
          setVanAngle(angle);

          // Auto-collect nearby checkpoints
          setCheckpoints((prevCheckpoints) => {
            return prevCheckpoints.map((cp) => {
              if (cp.status === 'pending') {
                const distToCp = calculateDistanceMeter(gpsCoord, cp.coordinate);
                // Within 50 meters
                if (distToCp <= 50) {
                  // Increments bins load safely
                  setCapacityWet(prev => Math.min(100, Math.floor(prev + 5 + Math.random() * 5)));
                  setCapacityDry(prev => Math.min(100, Math.floor(prev + 3 + Math.random() * 4)));
                  return { ...cp, status: 'collected' };
                }
              }
              return cp;
            });
          });
        }
      }, 350);
    }
    return () => clearInterval(interval);
  }, [vanIsMoving, isLoggedIn, currentNodeIndex, pathProgress, vanSpeedKmh, currentWard, residentLocation]);

  // Proximity monitor listener & trend calculations
  useEffect(() => {
    if (!isLoggedIn) return;

    const currentDistance = calculateDistanceMeter(vanCoordinate, residentLocation);
    const prevDistance = prevDistanceRef.current;

    // Determine direction trend
    let trend: 'approaching' | 'receding' | 'stationary' = 'stationary';
    if (Math.abs(currentDistance - prevDistance) > 3) {
      trend = currentDistance < prevDistance ? 'approaching' : 'receding';
    }
    setDistanceTrend(trend);

    // Limit alerts checking: must be isNear (<= 500m) AND approaching status
    const isNearLimit = currentDistance <= 500;
    if (isNearLimit && trend === 'approaching') {
      const now = Date.now();
      // Rate limit chime to prevent annoying continuous noise (wait at least 45 seconds between popups)
      if (now - lastAlertTimeRef.current > 45000) {
        lastAlertTimeRef.current = now;
        
        const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false, hour: 'numeric', minute: 'numeric', second: 'numeric' });
        const newAlert: ProximityAlert = {
          id: `ALR-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp,
          distanceMeter: currentDistance,
          direction: 'approaching',
          message: `Van has crossed into your 500m zone. Distance: ${currentDistance}m, Approaching! Ready your waste bins.`,
          read: false
        };

        setAlerts(prev => [newAlert, ...prev]);
        setTestNotification(newAlert.message);

        if (!isMuted) {
          playAlertChime();
        }

        // Auto remove visual banner after 7 seconds
        setTimeout(() => {
          setTestNotification(null);
        }, 7000);
      }
    }

    prevDistanceRef.current = currentDistance;
  }, [vanCoordinate, residentLocation, isMuted, isLoggedIn]);

  // Handler: login verification
  const handleBbmpLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const id = bbmpId.trim().toUpperCase();

    if (!id) {
      setErrorMsg('Please enter a valid BBMP Identifier');
      return;
    }

    // Check if Driver Code bypass is entered
    if (id.startsWith('BBMP-DRV') || id === 'DRIVER') {
      setCurrentRole('driver');
      setCurrentUser(null);
      setCurrentWard(BANGALORE_WARDS.W151); // Defaults to W151
      setIsLoggedIn(true);
      setErrorMsg('');
      playAlertChime();
      return;
    }

    // Try finding regular seeded resident
    const verifiedResident = SEEDED_RESIDENTS[id];
    if (verifiedResident) {
      setCurrentUser(verifiedResident);
      setCurrentWard(BANGALORE_WARDS[verifiedResident.wardId]);
      setCurrentRole('resident');
      setIsLoggedIn(true);
      setErrorMsg('');
      playAlertChime();
    } else {
      // Dynamic Resident ID creator for demo support!
      // Format: BBMP-RES- WARD NUMBER - RANDOM
      // e.g. BBMP-RES-17409 -> Ward 174
      const wardMatches = Object.keys(BANGALORE_WARDS).find(wCode => id.includes(String(BANGALORE_WARDS[wCode].number)));
      const resolvedWardId = wardMatches || 'W151';
      
      const newlyCreatedUser: ResidentProfile = {
        bbmpId: id.startsWith('BBMP-RES-') ? id : `BBMP-RES-${id.replace(/[^A-Z0-9]/ig, '')}`,
        name: 'Bangalore General Resident',
        address: `${BANGALORE_WARDS[resolvedWardId].coverageLocality}, Bengaluru`,
        wardId: resolvedWardId,
        phone: '+91 91000 00000',
        location: { x: 450, y: 400, lat: 12.9328, lng: 77.6256 }
      };

      setCurrentUser(newlyCreatedUser);
      setCurrentWard(BANGALORE_WARDS[resolvedWardId]);
      setCurrentRole('resident');
      setIsLoggedIn(true);
      setErrorMsg('');
      playAlertChime();
    }
  };

  // Handler: Quick autofill select logins
  const handleResidentAutofill = (key: string) => {
    const r = SEEDED_RESIDENTS[key];
    if (r) {
      setBbmpId(r.bbmpId);
    }
  };

  // Handler: Ticket complaints submissions
  const handleSubmitTicket = (category: 'missed' | 'irregular' | 'spillage' | 'misconduct' | 'other', desc: string) => {
    if (!currentUser) return;
    const newTkt: SupportTicket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      bbmpId: currentUser.bbmpId,
      residentName: currentUser.name,
      wardId: currentWard.id,
      category,
      description: desc,
      date: new Date().toISOString().split('T')[0],
      status: 'open'
    };
    setTickets([newTkt, ...tickets]);
  };

  // Handler: Checkpoint toggle overrides via map clicks or checkpoints list
  const handleSetCheckpointStatus = (id: string, status: 'collected' | 'skipped' | 'pending', skipReason?: string) => {
    setCheckpoints(prev => {
      return prev.map((cp) => {
        if (cp.id === id) {
          return { ...cp, status, skipReason };
        }
        return cp;
      });
    });
  };

  // Route Optimizer
  const handleRouteOptimization = () => {
    setIsOptimized(true);
    // Shuffle pending first elements visually to represent optimized sequence sorting path
    setCheckpoints(prev => {
      const sorted = [...prev].sort((a, b) => {
        if (a.householdId.startsWith('BBMP-RES')) return -1;
        if (b.householdId.startsWith('BBMP-RES')) return 1;
        return 0;
      });
      return sorted;
    });
    playAlertChime();
  };

  // Reset simulation back to start
  const handleResetRoute = () => {
    setCurrentNodeIndex(0);
    setPathProgress(0);
    setCapacityWet(15);
    setCapacityDry(10);
    setCheckpoints(prev => prev.map(c => ({ ...c, status: 'pending', skipReason: undefined })));
    setIsOptimized(false);
  };

  const currentDistance = calculateDistanceMeter(vanCoordinate, residentLocation);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans relative antialiased pb-6">
      
      {/* BBMP System Banner Toast */}
      {testNotification && (
        <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md bg-amber-600 text-white font-sans text-xs p-4 rounded shadow-lg z-55 border border-amber-500 flex items-start gap-3 animate-bounce">
          <Smartphone className="w-5 h-5 mt-0.5 shrink-0 animate-pulse text-amber-200" />
          <div className="flex-1">
            <span className="font-bold uppercase tracking-wider block text-[10px] text-amber-200">
              🚨 PROXIMITY PUSH NOTIFICATION
            </span>
            <p className="mt-0.5 font-semibold leading-normal">{testNotification}</p>
          </div>
          <button onClick={() => setTestNotification(null)} className="text-amber-200 font-bold px-1.5 py-0.5 hover:text-white">✕</button>
        </div>
      )}

      {/* BEFORE REGISTRATION LOGIN SCREEN */}
      {!isLoggedIn ? (
        <div className="flex-grow flex items-center justify-center py-10 px-4 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
            
            {/* Left Block BBMP Swachha Banner */}
            <div className="lg:col-span-12 xl:col-span-7 flex flex-col justify-center gap-6">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-emerald-700 text-white font-bold border border-emerald-600 text-[10px] tracking-wider uppercase rounded">
                  BBMP Swachha-Map Bangalore
                </span>
                <span className="flex items-center gap-1 font-mono text-[10px] text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded shadow-xs">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Live Radar Nodes
                </span>
              </div>
              
              <h1 className="font-display font-bold text-4xl sm:text-5xl text-slate-900 tracking-tight leading-tight">
                BBMP Swachha-Map <br />
                <span className="text-emerald-700 bg-gradient-to-r from-emerald-700 to-emerald-900 bg-clip-text text-transparent">
                  High-Density Ward Logistics
                </span>
              </h1>
              
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                BBMP Swachha-Map monitors waste vehicle positions across South, East, and North Zones. Get automated warning chimes as the loader advances through your layout segment, reducing outdoor standby times.
              </p>

              {/* BBMP Local Ward Schedules highlight list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2 max-w-xl">
                <div className="bg-white border border-slate-200 rounded p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2 font-bold text-xs text-slate-700 uppercase tracking-wider">
                    <span className="text-lg">🗑️</span> Mandatory 3-Way Rule
                  </div>
                  <p className="text-xs text-slate-500 leading-normal">
                    Wet waste (organic), dry waste (recyclables), and sanitary rejects must be handed over separately in bags.
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2 font-bold text-xs text-slate-700 uppercase tracking-wider">
                    <span className="text-lg">📢</span> Radar Proximity Alerts
                  </div>
                  <p className="text-xs text-slate-500 leading-normal">
                    Get an alert chime automatically when the collection loader crosses the 500m threshold, avoiding long waits outside.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Registration login form */}
            <div className="lg:col-span-12 xl:col-span-5 flex flex-col justify-center">
              <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-md flex flex-col gap-6 relative">
                <div className="absolute top-0 right-0 transform translate-x-1.5 -translate-y-1.5 bg-emerald-700 text-white text-[9px] font-bold px-2.5 py-1 rounded shadow-sm uppercase tracking-wider">
                  BBMP Authenticator
                </div>

                <div>
                  <h3 className="font-display font-bold text-slate-900 text-lg uppercase tracking-tight">Resident Portal Access</h3>
                  <p className="text-xs text-slate-500 mt-1">Verify your BBMP ID to lock your service schedule and watch your tracker</p>
                </div>

                {errorMsg && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded p-3 text-xs flex items-center gap-2 animate-pulse">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="font-medium">{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleBbmpLogin} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="bbmp-id-input" className="text-[10px] uppercase tracking-wider font-bold text-slate-600">Enter BBMP Resident ID</label>
                    <input
                      id="bbmp-id-input"
                      type="text"
                      placeholder="e.g. BBMP-RES-15101"
                      className="w-full text-xs p-3 border border-slate-300 rounded focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 focus:outline-hidden font-mono uppercase tracking-wide bg-slate-50 font-semibold"
                      value={bbmpId}
                      onChange={(e) => setBbmpId(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs py-3 rounded shadow transition-colors cursor-pointer text-center uppercase tracking-wider"
                  >
                    Verify Area Zone &amp; Enter
                  </button>
                </form>

                {/* Pre-seeded accounts click lists */}
                <div className="border-t border-slate-200 pt-4 flex flex-col gap-2.5">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mb-0.5 text-center">
                    SELECT DEMO VERIFIED RESIDENTS
                  </span>
                  
                  <div className="flex flex-col gap-2">
                    {Object.values(SEEDED_RESIDENTS).map((res) => (
                      <button
                        key={res.bbmpId}
                        onClick={() => handleResidentAutofill(res.bbmpId)}
                        className={`text-left text-xs p-2.5 rounded border transition-all cursor-pointer flex items-center justify-between group ${
                          bbmpId === res.bbmpId 
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold shadow-sm' 
                            : 'bg-slate-50/50 border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-[11px] text-slate-800">{res.name}</p>
                          <p className="text-[9px] text-slate-500 font-mono mt-0.5">{BANGALORE_WARDS[res.wardId].name} • {res.bbmpId}</p>
                        </div>
                        <span className="text-[10px] text-emerald-700 underline opacity-0 group-hover:opacity-100 font-bold">
                          Autofill
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-dashed border-slate-250 pt-3 flex flex-col gap-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block text-center">
                      OR ENTER SUPERVISOR PANEL
                    </span>
                    <button
                      onClick={() => {
                        setBbmpId('BBMP-DRV-151');
                        setCurrentRole('driver');
                        setIsLoggedIn(true);
                        playAlertChime();
                      }}
                      className="text-center text-xs p-2.5 rounded border border-emerald-300 bg-emerald-50/30 hover:bg-emerald-50/60 text-emerald-800 font-bold cursor-pointer transition-colors uppercase tracking-wider text-[11px]"
                    >
                      🚛 Bypass Log-In as BBMP Field Vehicle Driver
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* MAIN APPLICATION STREAM */
        <div className="flex-grow flex flex-col">
          
          {/* Main Top Header Block */}
          <header className="bg-emerald-700 text-white h-auto sm:h-14 py-3 sm:py-0 flex items-center justify-between px-4 sm:px-6 shrink-0 shadow-md sticky top-0 z-40">
            <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              
              <div className="flex items-center justify-between w-full sm:w-auto">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white rounded flex items-center justify-center shrink-0 shadow">
                    <div className="w-5 h-5 border-2 border-emerald-700 rounded-sm"></div>
                  </div>
                  <h1 className="text-sm sm:text-base font-black tracking-tight uppercase">
                    BBMP Swachha-Map <span className="font-light opacity-80 italic">Bangalore</span>
                  </h1>
                </div>
                
                {/* Switch view helper label for mobile */}
                <span className="sm:hidden text-[9px] font-bold uppercase px-2 py-0.5 bg-emerald-800 rounded">
                  {currentRole === 'driver' ? 'Field Driver' : 'Resident View'}
                </span>
              </div>

              {/* Service zone status & Selector Controls */}
              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-6 flex-grow">
                
                {/* Switch view buttons */}
                <div className="bg-emerald-800/80 border border-emerald-600/35 p-1 rounded flex items-center gap-1">
                  <button
                    onClick={() => {
                      setCurrentRole('resident');
                      if (!currentUser) {
                        const defaultRes = Object.values(SEEDED_RESIDENTS).find(r => r.wardId === currentWard.id) || SEEDED_RESIDENTS['BBMP-RES-15101'];
                        setCurrentUser(defaultRes);
                      }
                    }}
                    className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      currentRole === 'resident'
                        ? 'bg-white text-emerald-900 shadow-sm'
                        : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    👤 Resident
                  </button>
                  <button
                    onClick={() => {
                      setCurrentRole('driver');
                    }}
                    className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      currentRole === 'driver'
                        ? 'bg-white text-emerald-900 shadow-sm'
                        : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    🚛 Driver
                  </button>
                </div>

                {/* Ward Selector */}
                <select
                  className="bg-emerald-800 text-white border border-emerald-600/50 text-[11px] px-2.5 py-1 rounded focus:outline-hidden font-bold cursor-pointer"
                  value={currentWard.id}
                  onChange={(e) => {
                    const selectedWardCode = e.target.value;
                    setCurrentWard(BANGALORE_WARDS[selectedWardCode]);
                    const foundRes = Object.values(SEEDED_RESIDENTS).find(r => r.wardId === selectedWardCode);
                    if (foundRes) {
                      setCurrentUser(foundRes);
                    }
                  }}
                >
                  {Object.values(BANGALORE_WARDS).map((w) => (
                    <option key={w.id} value={w.id} className="text-slate-800">
                      {w.name} ({w.id})
                    </option>
                  ))}
                </select>

                {/* Info Block */}
                <div className="hidden md:flex items-center gap-4">
                  <div className="h-8 w-px bg-emerald-600/50"></div>
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] uppercase opacity-75 leading-none mb-1">Service Zone</span>
                    <span className="text-[11px] font-bold text-white">{currentWard.governingBody} - {currentWard.name}</span>
                  </div>
                  <div className="h-8 w-px bg-emerald-600/50"></div>
                  
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="text-xs font-bold leading-normal">{currentUser ? currentUser.name : "Anand Rao"}</p>
                      <p className="text-[9px] opacity-75 font-mono leading-none">
                        ID: {currentUser ? currentUser.bbmpId : "BBMP-DRV-151-M"}
                      </p>
                    </div>
                    <div className="w-8 h-8 bg-emerald-800 rounded-full flex items-center justify-center font-bold text-xs border border-emerald-500 shadow-inner shrink-0 leading-none">
                      {currentUser ? currentUser.name.split(' ').map(n=>n[0]).join('') : "AR"}
                    </div>
                  </div>
                </div>

                <div className="h-8 w-px bg-emerald-600/50"></div>

                <button
                  onClick={() => {
                    setIsLoggedIn(false);
                    setCurrentUser(null);
                    setBbmpId('');
                    setAlerts([]);
                  }}
                  className="bg-emerald-800 hover:bg-emerald-600 rounded p-1.5 text-emerald-100 hover:text-white transition-colors border border-emerald-600 cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>
          </header>

          {/* Core Interactive Desktop Grid Area */}
          <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 mt-6 flex-grow flex flex-col gap-6">
            
            {/* Quick summary strip */}
            <div className="flex flex-wrap items-center justify-between border border-slate-200 bg-white p-3.5 rounded shadow-sm gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded bg-emerald-600 animate-pulse shrink-0"></span>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                  Live Segment: <span className="text-slate-800 font-extrabold">{currentWard.coverageLocality}</span>
                </span>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono font-bold">
                <span className="text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded shadow-inner">
                  DISTANCE: <span className="text-slate-950 font-black">{currentDistance}m</span>
                </span>
                <span className="text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded shadow-inner">
                  loader speed: <span className="text-slate-950 font-black">{vanSpeedKmh} KM/H</span>
                </span>
                <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded shadow-inner">
                  STATUS: <span className="text-emerald-900 uppercase">Collecting Active</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column Map Element: covers 5 units */}
              <div className="lg:col-span-5 h-[500px] sm:h-[600px] lg:h-[650px]">
                <MapSimulator
                  ward={currentWard}
                  routePoints={WARD_ROUTES[currentWard.id]?.points || []}
                  checkpoints={checkpoints}
                  vanCoordinate={vanCoordinate}
                  vanAngle={vanAngle}
                  residentLocation={residentLocation}
                  onSetResidentLocation={(c) => {
                    setResidentLocation(c);
                    prevDistanceRef.current = calculateDistanceMeter(vanCoordinate, c);
                  }}
                  onSetCheckpointStatus={handleSetCheckpointStatus}
                  role={currentRole}
                />
              </div>

              {/* Right Column Layout depending on active Role: covers 7 units */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                {currentRole === 'resident' && currentUser ? (
                  <ResidentDashboard
                    resident={currentUser}
                    ward={currentWard}
                    distance={currentDistance}
                    direction={distanceTrend}
                    isMuted={isMuted}
                    onToggleMute={() => setIsMuted(!isMuted)}
                    alerts={alerts}
                    onTestChime={playAlertChime}
                    onClearAlerts={() => setAlerts([])}
                    onSubmitTicketClick={() => setIsTicketModalOpen(true)}
                  />
                ) : (
                  <DriverControls
                    ward={currentWard}
                    vanState={{
                      currentCoordinate: vanCoordinate,
                      previousCoordinate: null,
                      speedKmh: vanSpeedKmh,
                      directionAngle: vanAngle,
                      routeId: activeRouteId,
                      currentNodeIndex,
                      isMoving: vanIsMoving,
                      status: 'In Route',
                      capacityWet,
                      capacityDry
                    }}
                    onToggleMove={() => setVanIsMoving(!vanIsMoving)}
                    onSetSpeed={(s) => setVanSpeedKmh(s)}
                    onOptimizeRoute={handleRouteOptimization}
                    isOptimized={isOptimized}
                    checkpoints={checkpoints}
                    onSetCheckpointStatus={handleSetCheckpointStatus}
                    onResetRoute={handleResetRoute}
                  />
                )}
              </div>

            </div>

          </main>
        </div>
      )}

      {/* Ticket form modal launcher */}
      {isTicketModalOpen && currentUser && (
        <TicketPanel
          resident={currentUser}
          ward={currentWard}
          tickets={tickets}
          onSubmitTicket={handleSubmitTicket}
          onClose={() => setIsTicketModalOpen(false)}
        />
      )}

    </div>
  );
}


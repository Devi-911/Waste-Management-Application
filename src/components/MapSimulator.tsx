import React, { useRef, useState, useEffect } from 'react';
import { Truck, Home, MapPin, Compass, AlertCircle, Sparkles, Navigation } from 'lucide-react';
import { Coordinate, Checkpoint, WardZone } from '../types';
import { WARD_LANDMARKS, calculateDistanceMeter } from '../data';

interface MapSimulatorProps {
  ward: WardZone;
  routePoints: Coordinate[];
  checkpoints: Checkpoint[];
  vanCoordinate: Coordinate;
  vanAngle: number;
  residentLocation: Coordinate;
  onSetResidentLocation: (coord: Coordinate) => void;
  onSetCheckpointStatus?: (id: string, status: 'collected' | 'skipped' | 'pending') => void;
  role: 'resident' | 'driver';
}

export default function MapSimulator({
  ward,
  routePoints,
  checkpoints,
  vanCoordinate,
  vanAngle,
  residentLocation,
  onSetResidentLocation,
  onSetCheckpointStatus,
  role,
}: MapSimulatorProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredLandmark, setHoveredLandmark] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);
  const landmarks = WARD_LANDMARKS[ward.id] || [];

  // Convert SVG clicks to Coordinate values and update resident location
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000);

    // Bounding constraints
    if (x >= 0 && x <= 1000 && y >= 0 && y <= 1000) {
      // Calculate Bangalore GPS representation based on ward coefficients
      const center = { lat: 12.9328, lng: 77.6256 }; // Default center base
      const centerMap: Record<string, { lat: number, lng: number }> = {
        W151: { lat: 12.9328, lng: 77.6256 },
        W174: { lat: 12.9118, lng: 77.6387 },
        W112: { lat: 12.9614, lng: 77.6385 },
        W080: { lat: 13.0031, lng: 77.5682 },
        W149: { lat: 12.9282, lng: 77.5908 },
      };
      const actualCenter = centerMap[ward.id] || center;
      const latOffset = ((500 - y) / 500) * 0.008;
      const lngOffset = ((x - 500) / 500) * 0.009;

      onSetResidentLocation({
        x,
        y,
        lat: Number((actualCenter.lat + latOffset).toFixed(6)),
        lng: Number((actualCenter.lng + lngOffset).toFixed(6)),
      });
    }
  };

  // Distance between van and house (500m is roughly equivalent to 250px radius in SVG space)
  const distMeters = calculateDistanceMeter(vanCoordinate, residentLocation);
  const isNear = distMeters <= 500;

  // Render path markers
  const dPath = routePoints.reduce((acc, curr, index) => {
    return index === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
  }, '');

  return (
    <div className="bg-white rounded border border-slate-200 p-3 shadow-sm flex flex-col h-full" id="map-simulator-panel">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-tight text-slate-900 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-emerald-700 animate-pulse" />
            Live Layout Simulation Map
          </h3>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
            {role === 'resident' 
              ? "⚡ Click anywhere on the map to relocate your house and set coordinates" 
              : "🚛 Driver Mode: Tracks checkpoints along optimized sequence"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold tracking-wider flex items-center gap-1 ${role === 'driver' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-emerald-700 text-white'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
            {role === 'driver' ? 'Driver mode' : 'Resident mode'}
          </span>
        </div>
      </div>

      {/* Map Content */}
      <div className="relative w-full aspect-square border border-slate-200 rounded bg-slate-50 overflow-hidden select-none shadow-inner flex-grow">
        <svg
          ref={svgRef}
          viewBox="0 0 1000 1000"
          className="w-full h-full cursor-crosshair"
          onClick={handleMapClick}
        >
          {/* Grid Background */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#f1f5f9" strokeWidth="1" />
            </pattern>
            <radialGradient id="van-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="usr-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1000" height="1000" fill="url(#grid)" />

          {/* Boundaries of Ward description watermark */}
          <text x="50" y="80" className="text-slate-200 font-display font-bold text-3xl select-none uppercase tracking-widest fill-current">
            {ward.name}
          </text>
          <text x="50" y="115" className="text-slate-300 font-mono text-xs select-none fill-current">
            WARD ID: BBMP-{ward.id} | BBMP-{ward.governingBody.toUpperCase()}
          </text>

          {/* Map Landmarks (Parks, Lakes, etc.) */}
          {landmarks.map((landmark, i) => {
            let color = 'fill-emerald-100 stroke-emerald-400';
            let iconText = '🌳';
            if (landmark.type === 'lake') {
              color = 'fill-cyan-100 stroke-cyan-400';
              iconText = '💧';
            } else if (landmark.type === 'hospital') {
              color = 'fill-rose-100 stroke-rose-400';
              iconText = '🏥';
            } else if (landmark.type === 'temple') {
              color = 'fill-amber-100 stroke-amber-400';
              iconText = '🛕';
            } else if (landmark.type === 'office') {
              color = 'fill-slate-100 stroke-slate-300';
              iconText = '🏢';
            }

            return (
              <g
                key={i}
                transform={`translate(${landmark.x}, ${landmark.y})`}
                onMouseEnter={() => setHoveredLandmark(landmark.name)}
                onMouseLeave={() => setHoveredLandmark(null)}
                className="cursor-help transition-all duration-300 hover:scale-110"
              >
                {landmark.type === 'lake' ? (
                  <ellipse rx="50" ry="32" className={`${color} opacity-70 fill-blue-100 stroke-blue-300`} />
                ) : (
                  <circle r="30" className={`${color} fill-emerald-50 stroke-emerald-200 opacity-60`} />
                )}
                <text dy="6" textAnchor="middle" className="text-lg">{iconText}</text>
                <text dy="24" textAnchor="middle" className="text-[10px] font-mono font-bold fill-slate-400 tracking-tight">
                  {landmark.name.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* Collection Route Path in thick vector */}
          {dPath && (
            <path
              d={dPath}
              className="fill-none stroke-slate-300 stroke-[12] stroke-linecap-round stroke-linejoin-round"
            />
          )}
          {dPath && (
            <path
              d={dPath}
              className="fill-none stroke-emerald-500/30 stroke-[6] stroke-linecap-round stroke-linejoin-round"
            />
          )}

          {/* 500 Meters Radial Range Ring around moving Van (1000px layout width is ~2000m total width, so 500m is exactly 250px) */}
          <circle
            cx={vanCoordinate.x}
            cy={vanCoordinate.y}
            r="250"
            className="fill-none stroke-dashed stroke-orange-400/40 stroke-[2.5]"
            strokeDasharray="8,6"
          />
          <circle
            cx={vanCoordinate.x}
            cy={vanCoordinate.y}
            r="250"
            fill="url(#van-glow)"
            className="pointer-events-none"
          />

          {/* Checkpoints along the route network */}
          {checkpoints.map((p) => {
            const isCompleted = p.status === 'collected';
            const isSkipped = p.status === 'skipped';
            const size = p.householdId.startsWith('BBMP-RES') ? 14 : 9;

            let nodeFill = 'fill-slate-100 stroke-slate-400';
            if (isCompleted) nodeFill = 'fill-emerald-500 stroke-emerald-600';
            else if (isSkipped) nodeFill = 'fill-rose-500 stroke-rose-600';
            else if (p.householdId.startsWith('BBMP-RES')) nodeFill = 'fill-amber-400 stroke-amber-600';

            return (
              <g
                key={p.id}
                onMouseEnter={() => setHoveredPoint(p.name)}
                onMouseLeave={() => setHoveredPoint(null)}
                className="cursor-pointer transition-shadow"
                onClick={(e) => {
                  e.stopPropagation();
                  if (role === 'driver' && onSetCheckpointStatus) {
                    const nextSt = p.status === 'pending' ? 'collected' : p.status === 'collected' ? 'skipped' : 'pending';
                    onSetCheckpointStatus(p.id, nextSt);
                  }
                }}
              >
                <circle
                  cx={p.coordinate.x}
                  cy={p.coordinate.y}
                  r={size}
                  className={`stroke-2 transition-all duration-300 ${nodeFill}`}
                />
                {p.householdId.startsWith('BBMP-RES') && p.status === 'pending' && (
                  <circle
                    cx={p.coordinate.x}
                    cy={p.coordinate.y}
                    r={size + 8}
                    className="fill-none stroke-amber-500/50 stroke-1 map-ripple"
                  />
                )}
                {/* Floating tags */}
                {hoveredPoint === p.name && (
                  <g transform={`translate(${p.coordinate.x}, ${p.coordinate.y - 20})`}>
                    <rect x="-85" y="-18" width="170" height="24" rx="4" className="fill-slate-900/90" />
                    <text textAnchor="middle" y="-2" className="fill-white font-sans text-[10px] font-semibold">
                      {p.name.length > 28 ? p.name.substring(0, 25) + '...' : p.name}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Compass Pointer / Target Linkage Line (Dashed arrow from Van to Resident House) */}
          {isNear && (
            <line
              x1={vanCoordinate.x}
              y1={vanCoordinate.y}
              x2={residentLocation.x}
              y2={residentLocation.y}
              className="stroke-rose-400 stroke-2 stroke-dasharray-[5,5]"
              strokeDasharray="4,4"
            />
          )}

          {/* Resident's House Marker */}
          <circle
            cx={residentLocation.x}
            cy={residentLocation.y}
            r="45"
            fill="url(#usr-glow)"
            className="pointer-events-none"
          />
          <g
            transform={`translate(${residentLocation.x}, ${residentLocation.y})`}
            className="cursor-move group"
          >
            {/* Pulsing ring */}
            <circle
              r="18"
              className="fill-none stroke-cyan-500/40 stroke-2 map-ripple pointer-events-none"
            />
            <circle
              className="fill-cyan-50 stroke-cyan-500 stroke-2 transition-all duration-300 group-hover:scale-125"
              r="13"
            />
            <text textAnchor="middle" dy="4.5" className="text-sm select-none">
              🏠
            </text>
          </g>

          {/* moving Van (Truck Symbol) */}
          <g
            transform={`translate(${vanCoordinate.x}, ${vanCoordinate.y}) rotate(${vanAngle})`}
            className="transition-transform duration-200"
          >
            <circle r="22" className="fill-white stroke-orange-500 stroke-2 shadow-md" />
            <circle r="15" className="fill-orange-50 stroke-orange-400 stroke-1" />
            <g transform="translate(-10, -10)">
              <Truck className="w-5 h-5 text-orange-600" />
            </g>
            {/* Front indicator arrow pointer */}
            <polygon points="0,-26 -7,-17 7,-17" className="fill-orange-600 stroke-none" />
          </g>
        </svg>

        {/* Hover Overlays */}
        {hoveredLandmark && (
          <div className="absolute top-2 left-2 bg-slate-900/95 text-white font-sans text-xs px-2.5 py-1.5 rounded-lg border border-slate-700/50 shadow flex items-center gap-1.5 leading-none transition-all duration-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Landmark: <strong>{hoveredLandmark}</strong></span>
          </div>
        )}

        {/* Proximity Watermark Indicator */}
        <div className={`absolute bottom-3 left-3 px-3.5 py-2.5 rounded border shadow-lg flex flex-col transition-all duration-300 ${
          isNear
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-slate-900/90 border-slate-700/50 text-slate-100'
        }`}>
          <div className="flex items-center gap-1.5">
            <Compass className={`w-3.5 h-3.5 ${isNear ? 'text-amber-600 animate-pulse' : 'text-slate-400'}`} />
            <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${isNear ? 'text-amber-800' : 'text-slate-350'}`}>
              Van Proximity Radar
            </span>
          </div>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-xl font-black font-mono tracking-tight ${isNear ? 'text-amber-950' : 'text-white'}`}>
              {distMeters.toLocaleString()}m
            </span>
            <span className={`text-[9px] font-bold uppercase tracking-widest ${isNear ? 'text-amber-700' : 'text-slate-400'}`}>Away</span>
          </div>
          <div className="mt-1 text-[9px] uppercase font-bold tracking-wider flex items-center gap-1">
            {isNear ? (
              <span className="text-amber-700 flex items-center gap-1 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                🚨 Approaching (&lt; 500m)
              </span>
            ) : (
              <span className="text-slate-400 font-medium">Safe Radius (Outside Zone)</span>
            )}
          </div>
        </div>

        {/* Live GPS Coordinates Watermark in Monospace */}
        <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-sm border border-slate-800/80 rounded-lg p-2 font-mono text-[10px] text-emerald-400 shadow-xl flex flex-col gap-0.5 pointer-events-none">
          <div className="flex items-center gap-1.5 text-slate-400 border-b border-slate-800 pb-1 mb-1 font-sans font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            LIVE RADAR UNIT
          </div>
          <div className="flex justify-between gap-4">
            <span>VAN LAT:</span>
            <span className="text-white font-medium">{vanCoordinate.lat.toFixed(6)}° N</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>VAN LNG:</span>
            <span className="text-white font-medium">{vanCoordinate.lng.toFixed(6)}° E</span>
          </div>
          <div className="flex justify-between gap-4 border-t border-slate-900 pt-1 mt-1 text-slate-400">
            <span>RES LAT:</span>
            <span className="text-white">{residentLocation.lat.toFixed(6)}° N</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>RES LNG:</span>
            <span className="text-white">{residentLocation.lng.toFixed(6)}° E</span>
          </div>
        </div>
      </div>
    </div>
  );
}

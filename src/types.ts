export interface Coordinate {
  x: number; // 0 to 1000 for canvas coordinates
  y: number;
  lat: number; // Simulated Bangalore lat (e.g. 12.93xx)
  lng: number; // Simulated Bangalore lng (e.g. 77.61xx)
}

export interface WardZone {
  id: string; // e.g., W151
  number: number;
  name: string;
  governingBody: string; // e.g., BBMP South Zone
  coverageLocality: string; // e.g., Koramangala 4th Block
  dryDays: string[]; // e.g. ["Tuesday", "Friday"]
  wetDays: string[]; // e.g. ["Daily"]
  sanitaryDays: string[]; // e.g. ["Saturday"]
  timing: string; // e.g. "07:00 AM - 10:30 AM"
  helpline: string;
  supervisorName: string;
  supervisorPhone: string;
}

export interface ServiceRoute {
  id: string;
  wardId: string;
  name: string;
  points: Coordinate[]; // Points along the collection route
  checkpoints: Checkpoint[]; // Houses/points of collection
}

export interface Checkpoint {
  id: string;
  name: string;
  coordinate: Coordinate;
  status: 'pending' | 'collected' | 'skipped';
  skipReason?: string;
  householdId: string; // BBMP ID mapping if any
}

export interface ResidentProfile {
  bbmpId: string;
  name: string;
  wardId: string;
  address: string;
  location: Coordinate;
  phone: string;
}

export interface VanState {
  currentCoordinate: Coordinate;
  previousCoordinate: Coordinate | null;
  speedKmh: number;
  directionAngle: number; // 0-360 for rotation of van icon
  routeId: string;
  currentNodeIndex: number;
  isMoving: boolean;
  status: 'In Route' | 'Full' | 'Break' | 'Finished';
  capacityWet: number; // percentage (0-100)
  capacityDry: number; // percentage (0-100)
}

export interface SupportTicket {
  id: string;
  bbmpId: string;
  residentName: string;
  wardId: string;
  category: 'missed' | 'irregular' | 'spillage' | 'misconduct' | 'other';
  description: string;
  date: string;
  status: 'open' | 'investigating' | 'resolved';
  feedback?: string;
}

export interface ProximityAlert {
  id: string;
  timestamp: string;
  distanceMeter: number;
  direction: 'approaching' | 'receding' | 'stationary';
  message: string;
  read: boolean;
  audioTriggered?: boolean;
}

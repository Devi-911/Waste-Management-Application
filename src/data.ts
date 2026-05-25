import { WardZone, Coordinate, ServiceRoute, ResidentProfile, SupportTicket } from './types';

// Let's define the 5 standard Bangalore wards
export const BANGALORE_WARDS: Record<string, WardZone> = {
  W151: {
    id: 'W151',
    number: 151,
    name: 'Koramangala Ward',
    governingBody: 'BBMP South Zone',
    coverageLocality: 'Koramangala 4th Block & 3rd Block',
    dryDays: ['Tuesday', 'Friday'],
    wetDays: ['Monday', 'Wednesday', 'Thursday', 'Saturday', 'Sunday'],
    sanitaryDays: ['Saturday'],
    timing: '07:00 AM - 10:30 AM',
    helpline: '+91 80 2266 0000',
    supervisorName: 'Mr. Ramesh Gowda',
    supervisorPhone: '+91 94806 85301'
  },
  W174: {
    id: 'W174',
    number: 174,
    name: 'HSR Layout Ward',
    governingBody: 'BBMP South Zone',
    coverageLocality: 'HSR Sector 3 & Sector 4',
    dryDays: ['Monday', 'Thursday'],
    wetDays: ['Tuesday', 'Wednesday', 'Friday', 'Saturday', 'Sunday'],
    sanitaryDays: ['Saturday'],
    timing: '07:30 AM - 11:00 AM',
    helpline: '+91 80 2266 0001',
    supervisorName: 'Mrs. Geetha Reddy',
    supervisorPhone: '+91 94806 85302'
  },
  W112: {
    id: 'W112',
    number: 112,
    name: 'Domlur Ward',
    governingBody: 'BBMP East Zone',
    coverageLocality: 'Domlur Stage II & ESI Hospital Area',
    dryDays: ['Wednesday', 'Saturday'],
    wetDays: ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Sunday'],
    sanitaryDays: ['Wednesday'],
    timing: '06:45 AM - 10:00 AM',
    helpline: '+91 80 2266 0002',
    supervisorName: 'Mr. Manjunath Swamy',
    supervisorPhone: '+91 94806 85303'
  },
  W080: {
    id: 'W080',
    number: 80,
    name: 'Malleshwaram Ward',
    governingBody: 'BBMP West Zone',
    coverageLocality: 'Malleshwaram 15th to 18th Cross',
    dryDays: ['Tuesday', 'Saturday'],
    wetDays: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Sunday'],
    sanitaryDays: ['Thursday'],
    timing: '07:00 AM - 10:45 AM',
    helpline: '+91 80 2266 0003',
    supervisorName: 'Mrs. Lalitha Sastry',
    supervisorPhone: '+91 94806 85304'
  },
  W149: {
    id: 'W149',
    number: 149,
    name: 'Jayanagar Ward',
    governingBody: 'BBMP South Zone',
    coverageLocality: 'Jayanagar 4th Block & 5th Block',
    dryDays: ['Monday', 'Friday'],
    wetDays: ['Tuesday', 'Wednesday', 'Thursday', 'Saturday', 'Sunday'],
    sanitaryDays: ['Saturday'],
    timing: '07:15 AM - 10:45 AM',
    helpline: '+91 80 2266 0004',
    supervisorName: 'Mr. Siddaramaiah K.',
    supervisorPhone: '+91 94806 85305'
  }
};

// Ward Center Lat Lng references for GPS calculations
export const WARD_CENTERS: Record<string, { lat: number, lng: number }> = {
  W151: { lat: 12.9328, lng: 77.6256 }, // Koramangala
  W174: { lat: 12.9118, lng: 77.6387 }, // HSR Layout
  W112: { lat: 12.9614, lng: 77.6385 }, // Domlur
  W080: { lat: 13.0031, lng: 77.5682 }, // Malleshwaram
  W149: { lat: 12.9282, lng: 77.5908 }  // Jayanagar
};

// Generate realistic SVG layout coordinates and mapping helper
export function canvasToGps(x: number, y: number, wardId: string): Coordinate {
  const center = WARD_CENTERS[wardId] || WARD_CENTERS.W151;
  // Let 1000px on the SVG map translate to roughly 2km (0.018 degrees lat/lng)
  const latOffset = ((500 - y) / 500) * 0.008; // Y decreases as Latitude increases
  const lngOffset = ((x - 500) / 500) * 0.009; // X increases as Longitude increases
  return {
    x,
    y,
    lat: Number((center.lat + latOffset).toFixed(6)),
    lng: Number((center.lng + lngOffset).toFixed(6))
  };
}

// Pre-seeded residents for quick login selection
export const SEEDED_RESIDENTS: Record<string, ResidentProfile> = {
  'BBMP-RES-15101': {
    bbmpId: 'BBMP-RES-15101',
    name: 'Vijay Kumar',
    wardId: 'W151',
    address: 'Flat 102, Shanthi Enclave, 4th Block, Koramangala',
    phone: '+91 98450 12345',
    location: { x: 420, y: 350, lat: 12.93408, lng: 77.62416 }
  },
  'BBMP-RES-17402': {
    bbmpId: 'BBMP-RES-17402',
    name: 'Aishwarya Rao',
    wardId: 'W174',
    address: 'No. 456, 14th Cross, Sector 3, HSR Layout',
    phone: '+91 97412 89012',
    location: { x: 620, y: 480, lat: 12.91212, lng: 77.64086 }
  },
  'BBMP-RES-11203': {
    bbmpId: 'BBMP-RES-11203',
    name: 'Syed Roshan',
    wardId: 'W112',
    address: 'House 89, 2nd Main, Domlur Stage II',
    phone: '+91 94480 34567',
    location: { x: 310, y: 520, lat: 12.96108, lng: 77.63508 }
  },
  'BBMP-RES-08004': {
    bbmpId: 'BBMP-RES-08004',
    name: 'Meenakshi Iyer',
    address: 'No. 12, 17th Cross, Sampige Road, Malleshwaram',
    wardId: 'W080',
    phone: '+91 99001 56789',
    location: { x: 810, y: 250, lat: 13.0071, lng: 77.57378 }
  },
  'BBMP-RES-14905': {
    bbmpId: 'BBMP-RES-14905',
    name: 'Deepak Hegde',
    address: 'No. 78, 9th Main, Jayanagar 4th Block',
    wardId: 'W149',
    phone: '+91 98860 77112',
    location: { x: 500, y: 650, lat: 12.9258, lng: 77.5908 }
  }
};

// Generates routes for each ward
// Routes are mapped as SVG path coords (x: 0-1000, y: 0-1000).
// Each route includes multiple checkpoints (residential areas)
export const WARD_ROUTES: Record<string, ServiceRoute> = {
  W151: {
    id: 'R151',
    wardId: 'W151',
    name: 'Koramangala 4th Block Core Route',
    points: [
      { x: 100, y: 200, lat: 12.9392, lng: 77.6184 },
      { x: 300, y: 200, lat: 12.9392, lng: 77.6220 },
      { x: 300, y: 350, lat: 12.9368, lng: 77.6220 },
      { x: 450, y: 350, lat: 12.9368, lng: 77.6247 }, // Close to resident (x: 420, y: 350) - around 30m away
      { x: 450, y: 550, lat: 12.9336, lng: 77.6247 },
      { x: 600, y: 550, lat: 12.9336, lng: 77.6274 },
      { x: 600, y: 750, lat: 12.9304, lng: 77.6274 },
      { x: 800, y: 750, lat: 12.9304, lng: 77.6310 },
      { x: 800, y: 900, lat: 12.9280, lng: 77.6310 }
    ].map(p => canvasToGps(p.x, p.y, 'W151')),
    checkpoints: [
      { id: 'C151-1', name: 'Krishna Temple Road Corner', coordinate: canvasToGps(200, 200, 'W151'), status: 'collected', householdId: 'H-1025' },
      { id: 'C151-2', name: 'St. Johns Access Lane', coordinate: canvasToGps(300, 275, 'W151'), status: 'collected', householdId: 'H-1088' },
      { id: 'C151-3', name: 'Shanthi Enclave Gate (Your House Area)', coordinate: canvasToGps(420, 350, 'W151'), status: 'pending', householdId: 'BBMP-RES-15101' },
      { id: 'C151-4', name: 'Canara Bank Arc', coordinate: canvasToGps(450, 450, 'W151'), status: 'pending', householdId: 'H-1144' },
      { id: 'C151-5', name: 'Mestripalya Park Circle', coordinate: canvasToGps(550, 550, 'W151'), status: 'pending', householdId: 'H-1230' },
      { id: 'C151-6', name: 'Post Office Lane', coordinate: canvasToGps(600, 650, 'W151'), status: 'pending', householdId: 'H-1314' },
      { id: 'C151-7', name: 'Wipro Park Back Alley', coordinate: canvasToGps(750, 750, 'W151'), status: 'pending', householdId: 'H-1492' }
    ]
  },
  W174: {
    id: 'R174',
    wardId: 'W174',
    name: 'HSR Layout Sector 3 Main Avenue Route',
    points: [
      { x: 200, y: 800, lat: 12.90732, lng: 77.6333 },
      { x: 400, y: 800, lat: 12.90732, lng: 77.6369 },
      { x: 400, y: 600, lat: 12.91052, lng: 77.6369 },
      { x: 600, y: 600, lat: 12.91052, lng: 77.6405 },
      { x: 600, y: 450, lat: 12.91292, lng: 77.6405 }, // Close to resident (x: 620, y: 480)
      { x: 800, y: 450, lat: 12.91292, lng: 77.6441 },
      { x: 800, y: 200, lat: 12.91692, lng: 77.6441 }
    ].map(p => canvasToGps(p.x, p.y, 'W174')),
    checkpoints: [
      { id: 'C174-1', name: 'Lawrence High School Road', coordinate: canvasToGps(300, 800, 'W174'), status: 'collected', householdId: 'H-2019' },
      { id: 'C174-2', name: 'Police Station Junction', coordinate: canvasToGps(400, 700, 'W174'), status: 'collected', householdId: 'H-2140' },
      { id: 'C174-3', name: '14th Cross Villa Compound', coordinate: canvasToGps(500, 600, 'W174'), status: 'collected', householdId: 'H-2201' },
      { id: 'C174-4', name: 'HSR Sector 3 Playground', coordinate: canvasToGps(620, 480, 'W174'), status: 'pending', householdId: 'BBMP-RES-17402' },
      { id: 'C174-5', name: 'Lalbagh nursery outlet', coordinate: canvasToGps(700, 450, 'W174'), status: 'pending', householdId: 'H-2321' },
      { id: 'C174-6', name: 'BDC Complex backroad', coordinate: canvasToGps(800, 325, 'W174'), status: 'pending', householdId: 'H-2455' }
    ]
  },
  W112: {
    id: 'R112',
    wardId: 'W112',
    name: 'Domlur Stage II Central Loop',
    points: [
      { x: 150, y: 300, lat: 12.96428, lng: 77.6322 },
      { x: 450, y: 300, lat: 12.96428, lng: 77.6376 },
      { x: 450, y: 500, lat: 12.96108, lng: 77.6376 },
      { x: 300, y: 500, lat: 12.96108, lng: 77.6349 }, // Close to resident (x: 310, y: 520)
      { x: 300, y: 700, lat: 12.95788, lng: 77.6349 },
      { x: 600, y: 700, lat: 12.95788, lng: 77.6403 }
    ].map(p => canvasToGps(p.x, p.y, 'W112')),
    checkpoints: [
      { id: 'C112-1', name: 'Domlur Flyover Ramp Road', coordinate: canvasToGps(300, 300, 'W112'), status: 'collected', householdId: 'H-3001' },
      { id: 'C112-2', name: 'Shanthi Sagar Back Road', coordinate: canvasToGps(450, 400, 'W112'), status: 'collected', householdId: 'H-3054' },
      { id: 'C112-3', name: 'Domlur Club Gate', coordinate: canvasToGps(350, 500, 'W112'), status: 'pending', householdId: 'H-3129' },
      { id: 'C112-4', name: '2nd Main Residential Alley', coordinate: canvasToGps(310, 520, 'W112'), status: 'pending', householdId: 'BBMP-RES-11203' },
      { id: 'C112-5', name: 'BDA Park Domlur', coordinate: canvasToGps(300, 600, 'W112'), status: 'pending', householdId: 'H-3245' },
      { id: 'C112-6', name: 'Laxmi Temple Circle', coordinate: canvasToGps(450, 700, 'W112'), status: 'pending', householdId: 'H-3392' }
    ]
  },
  W080: {
    id: 'R080',
    wardId: 'W080',
    name: 'Malleshwaram Heritage Corridor Route',
    points: [
      { x: 800, y: 100, lat: 13.0095, lng: 77.5736 },
      { x: 800, y: 250, lat: 13.0071, lng: 77.5736 }, // Close to resident (x: 810, y: 250)
      { x: 500, y: 250, lat: 13.0071, lng: 77.5682 },
      { x: 500, y: 550, lat: 13.0023, lng: 77.5682 },
      { x: 300, y: 550, lat: 13.0023, lng: 77.5646 },
      { x: 300, y: 800, lat: 12.9983, lng: 77.5646 }
    ].map(p => canvasToGps(p.x, p.y, 'W080')),
    checkpoints: [
      { id: 'C080-1', name: 'Kadu Malleshwara Temple Road', coordinate: canvasToGps(800, 175, 'W080'), status: 'collected', householdId: 'H-4011' },
      { id: 'C080-2', name: 'Sampige Road 17th Cross Gate', coordinate: canvasToGps(810, 250, 'W080'), status: 'pending', householdId: 'BBMP-RES-08004' },
      { id: 'C080-3', name: 'CTR Restaurant Circle', coordinate: canvasToGps(650, 250, 'W080'), status: 'pending', householdId: 'H-4112' },
      { id: 'C080-4', name: 'Margosa Road 15th Cross', coordinate: canvasToGps(500, 400, 'W080'), status: 'pending', householdId: 'H-4244' },
      { id: 'C080-5', name: 'Malleshwaram Railway Stn Road', coordinate: canvasToGps(400, 550, 'W080'), status: 'pending', householdId: 'H-4390' },
      { id: 'C080-6', name: 'Veena Stores Junction', coordinate: canvasToGps(300, 675, 'W080'), status: 'pending', householdId: 'H-4509' }
    ]
  },
  W149: {
    id: 'R149',
    wardId: 'W149',
    name: 'Jayanagar 4th Block Greens Route',
    points: [
      { x: 200, y: 500, lat: 12.9306, lng: 77.5854 },
      { x: 500, y: 500, lat: 12.9306, lng: 77.5908 },
      { x: 500, y: 650, lat: 12.9258, lng: 77.5908 }, // Close to resident (x: 500, y: 650)
      { x: 500, y: 850, lat: 12.9226, lng: 77.5908 },
      { x: 800, y: 850, lat: 12.9226, lng: 77.5962 }
    ].map(p => canvasToGps(p.x, p.y, 'W149')),
    checkpoints: [
      { id: 'C149-1', name: '3rd Block Shopping Complex Corner', coordinate: canvasToGps(350, 500, 'W149'), status: 'collected', householdId: 'H-5001' },
      { id: 'C149-2', name: 'Jayanagar Post Office', coordinate: canvasToGps(500, 575, 'W149'), status: 'collected', householdId: 'H-5120' },
      { id: 'C149-3', name: '9th Main Elite Villas', coordinate: canvasToGps(500, 650, 'W149'), status: 'pending', householdId: 'BBMP-RES-14905' },
      { id: 'C149-4', name: 'Cool Joint Circle', coordinate: canvasToGps(500, 750, 'W149'), status: 'pending', householdId: 'H-5290' },
      { id: 'C149-5', name: 'Maiyas Restaurant Corner', coordinate: canvasToGps(650, 850, 'W149'), status: 'pending', householdId: 'H-5431' }
    ]
  }
};

// Seed support tickets for resident reference
export const SEEDED_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-1002',
    bbmpId: 'BBMP-RES-15101',
    residentName: 'Vijay Kumar',
    wardId: 'W151',
    category: 'irregular',
    description: 'Van timing has shifted from 8 AM to 12 PM in the last week, causing waste bags to sit outside and attract street dogs.',
    date: '2026-05-24',
    status: 'investigating',
    feedback: 'Assigned to Sector Supervisor Ramesh Gowda. Under investigation.'
  },
  {
    id: 'TKT-1001',
    bbmpId: 'BBMP-RES-15101',
    residentName: 'Vijay Kumar',
    wardId: 'W151',
    category: 'missed',
    description: 'Dry waste was not collected on Friday. Van left the street early.',
    date: '2026-05-22',
    status: 'resolved',
    feedback: 'Re-routed dry waste vehicle on Saturday. Waste has been collected successfully.'
  },
  {
    id: 'TKT-2005',
    bbmpId: 'BBMP-RES-17402',
    residentName: 'Aishwarya Rao',
    wardId: 'W174',
    category: 'spillage',
    description: 'Garbage spilled on road near playground during loader operation. It was left swept aside.',
    date: '2026-05-23',
    status: 'open'
  }
];

// Calculate distance in meters between two lat/lng points using simplified Haversine
export function calculateDistanceMeter(coord1: { lat: number, lng: number }, coord2: { lat: number, lng: number }): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (coord1.lat * Math.PI) / 180;
  const phi2 = (coord2.lat * Math.PI) / 180;
  const deltaPhi = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const deltaLambda = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

// Map styles and obstacles for realistic aesthetic simulation
export interface Landmark {
  name: string;
  x: number;
  y: number;
  type: 'park' | 'lake' | 'hospital' | 'temple' | 'office' | 'residential';
}

export const WARD_LANDMARKS: Record<string, Landmark[]> = {
  W151: [
    { name: 'Koramangala 3rd Block Park', x: 220, y: 110, type: 'park' },
    { name: 'St. John\'s Hospital Complex', x: 190, y: 450, type: 'hospital' },
    { name: 'Wipro Park Circle', x: 700, y: 700, type: 'park' },
    { name: 'BBMP Ward Office', x: 480, y: 220, type: 'office' },
    { name: 'Koramangala Club', x: 810, y: 550, type: 'residential' }
  ],
  W174: [
    { name: 'HSR Sector 3 Playground', x: 450, y: 480, type: 'park' },
    { name: 'National Institute of Fashion Tech', x: 750, y: 650, type: 'office' },
    { name: 'Agara Lake Side', x: 250, y: 300, type: 'park' },
    { name: 'BBMP Health Clinic', x: 620, y: 250, type: 'hospital' }
  ],
  W112: [
    { name: 'BDA Park Domlur', x: 400, y: 650, type: 'park' },
    { name: 'Domlur Ground', x: 220, y: 400, type: 'park' },
    { name: 'Domlur Club', x: 420, y: 220, type: 'office' },
    { name: 'Military Area Compound', x: 680, y: 450, type: 'residential' }
  ],
  W080: [
    { name: 'Kadu Malleshwara Temple', x: 800, y: 110, type: 'temple' },
    { name: 'Sankey Tank South Gate', x: 300, y: 150, type: 'park' },
    { name: 'Malleshwaram Playground', x: 450, y: 650, type: 'park' },
    { name: 'IISc Boundary Road', x: 200, y: 400, type: 'residential' }
  ],
  W149: [
    { name: 'Jayanagar 4th Block Park', x: 300, y: 350, type: 'park' },
    { name: 'Madhavan Park Oasis', x: 650, y: 250, type: 'park' },
    { name: 'Government General Hospital', x: 700, y: 700, type: 'hospital' },
    { name: 'Maiyas Heritage Kitchen', x: 810, y: 450, type: 'office' }
  ]
};

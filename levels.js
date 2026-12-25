// 10 Handcrafted Levels for Ambulance Rush (1000 x 620 arena)
// Each level emphasizes choosing the fastest safe route to emergencies.
/**
 * @typedef {Object} LevelConfig
 * @property {number} id - 1-based sector number.
 * @property {string} name - Display name of the city sector.
 * @property {string} subtitle - Short mission briefing.
 * @property {number} timeLimit - Golden Hour countdown in seconds.
 * @property {'clear'|'rain'} weather - Active weather condition.
 * @property {boolean} night - Enables dark overlay with headlight cone.
 * @property {boolean} returnToHospital - Requires returning to hospital after pickup.
 * @property {string} [tutorial] - Optional hint banner text.
 *
 * Coordinate System:
 * - Origin (0, 0) is top-left of the 1000x620 canvas.
 * - Roads, buildings, cones, hazards, and hospital zones use { x, y, w, h } rectangles.
 * - Traffic entities use { x, y, vx, vy, min, max, color } patrol bounds.
 */

window.LEVELS = [
  // LEVEL 1: Tutorial — Structured choice between blocked shortcut and clear safe route
  {
    id: 1,
    name: 'Sunny Suburbs',
    subtitle: 'Tutorial: Choose the fastest safe route',
    timeLimit: 40,
    weather: 'clear',
    night: false,
    returnToHospital: false,
    tutorial: 'TUTORIAL: The direct top road is blocked by construction! Take the clear lower avenue to reach the emergency fast.',
    hospital: { x: 90, y: 150, w: 96, h: 76 },
    start: { x: 140, y: 270, angle: 0 },
    emergencies: [{ x: 875, y: 270, label: 'Minor Crash' }],
    roads: [
      { x: 60, y: 230, w: 880, h: 80 },   // Main direct road
      { x: 240, y: 230, w: 80, h: 260 },   // South turn 1
      { x: 240, y: 410, w: 540, h: 80 },   // Safe lower avenue
      { x: 700, y: 230, w: 80, h: 260 },   // North return to target
    ],
    buildings: [
      { x: 350, y: 80, w: 320, h: 110, color: '#334155', roof: '#475569', label: 'SUBURB HOMES' },
      { x: 360, y: 330, w: 300, h: 60, color: '#1e3a5f', roof: '#2563eb', label: 'CITY PARK' },
      { x: 800, y: 80, w: 140, h: 110, color: '#3f3f46', roof: '#52525b', label: 'CLINIC' },
    ],
    cones: [
      { x: 470, y: 242, w: 40, h: 56 },
      { x: 520, y: 242, w: 40, h: 56 },
    ],
    puddles: [],
    fires: [],
    lights: [],
    trains: [],
    traffic: []
  },

  // LEVEL 2: Competing Hazard Pattern — Moving traffic + timed traffic lights
  {
    id: 2,
    name: 'Downtown Crossing',
    subtitle: 'Adapt to moving traffic & timed signals',
    timeLimit: 42,
    weather: 'clear',
    night: false,
    returnToHospital: false,
    tutorial: 'ADAPT: Traffic now patrols the avenues! Watch the red/green signals or press SPACE for Siren Boost to clear traffic.',
    hospital: { x: 80, y: 70, w: 96, h: 72 },
    start: { x: 130, y: 185, angle: 0 },
    emergencies: [{ x: 880, y: 495, label: 'Heart Alert' }],
    roads: [
      { x: 60, y: 145, w: 880, h: 76 },
      { x: 60, y: 310, w: 880, h: 76 },
      { x: 60, y: 460, w: 880, h: 76 },
      { x: 240, y: 145, w: 76, h: 391 },
      { x: 520, y: 145, w: 76, h: 391 },
      { x: 800, y: 145, w: 76, h: 391 },
    ],
    buildings: [
      { x: 340, y: 235, w: 155, h: 60, color: '#334155', roof: '#475569', label: 'PLAZA' },
      { x: 620, y: 235, w: 155, h: 60, color: '#3f3f46', roof: '#52525b', label: 'BANK' },
      { x: 340, y: 398, w: 155, h: 50, color: '#1e293b', roof: '#334155', label: 'CAFE' },
      { x: 620, y: 398, w: 155, h: 50, color: '#312e81', roof: '#4338ca', label: 'MALL' },
    ],
    cones: [
      { x: 536, y: 245, w: 44, h: 44 },
    ],
    puddles: [],
    fires: [],
    lights: [
      { x: 278, y: 183, period: 5.0, offset: 0 },
      { x: 558, y: 348, period: 5.0, offset: 2.5 },
    ],
    trains: [],
    traffic: [
      { x: 380, y: 165, vx: 135, vy: 0, minX: 100, maxX: 890, color: '#38bdf8' },
      { x: 720, y: 330, vx: -150, vy: 0, minX: 100, maxX: 890, color: '#fbbf24' },
      { x: 260, y: 420, vx: 0, vy: -120, minY: 165, maxY: 515, color: '#a78bfa' },
      { x: 820, y: 220, vx: 0, vy: 130, minY: 165, maxY: 515, color: '#f472b6' },
    ]
  },

  // LEVEL 3: Construction Chaos
  {
    id: 3,
    name: 'Construction Chaos',
    subtitle: 'Navigate roadwork detours & work zones',
    timeLimit: 44,
    weather: 'clear',
    night: false,
    returnToHospital: false,
    tutorial: 'DETOUR: Roadwork cones block the fast lanes. Thread the safe gaps without scraping your ambulance!',
    hospital: { x: 60, y: 490, w: 96, h: 72 },
    start: { x: 110, y: 440, angle: -Math.PI / 2 },
    emergencies: [{ x: 890, y: 120, label: 'Scaffold Fall' }],
    roads: [
      { x: 70, y: 80, w: 860, h: 76 },
      { x: 70, y: 260, w: 860, h: 76 },
      { x: 70, y: 440, w: 860, h: 76 },
      { x: 70, y: 80, w: 76, h: 436 },
      { x: 350, y: 80, w: 76, h: 436 },
      { x: 630, y: 80, w: 76, h: 436 },
      { x: 854, y: 80, w: 76, h: 436 },
    ],
    buildings: [
      { x: 170, y: 172, w: 155, h: 70, color: '#422006', roof: '#713f12', label: 'SITE A' },
      { x: 450, y: 172, w: 155, h: 70, color: '#334155', roof: '#475569', label: 'OFFICE' },
      { x: 730, y: 172, w: 100, h: 70, color: '#3f3f46', roof: '#52525b', label: 'DEPOT' },
      { x: 170, y: 352, w: 155, h: 70, color: '#1e293b', roof: '#334155', label: 'WAREHOUSE' },
      { x: 450, y: 352, w: 155, h: 70, color: '#422006', roof: '#713f12', label: 'SITE B' },
    ],
    cones: [
      { x: 220, y: 95, w: 42, h: 48 },
      { x: 490, y: 275, w: 42, h: 48 },
      { x: 646, y: 185, w: 44, h: 44 },
      { x: 366, y: 375, w: 44, h: 44 },
      { x: 755, y: 455, w: 42, h: 48 },
    ],
    puddles: [
      { x: 520, y: 118, r: 28 },
      { x: 260, y: 298, r: 28 },
    ],
    fires: [],
    lights: [],
    trains: [],
    traffic: [
      { x: 200, y: 460, vx: 140, vy: 0, minX: 110, maxX: 880, color: '#fb923c' },
      { x: 780, y: 280, vx: -155, vy: 0, minX: 110, maxX: 880, color: '#fbbf24' },
      { x: 874, y: 350, vx: 0, vy: -135, minY: 120, maxY: 480, color: '#38bdf8' },
    ]
  },

  // LEVEL 4: Rush Hour Gridlock
  {
    id: 4,
    name: 'Rush Hour Gridlock',
    subtitle: 'Heavy multi-lane traffic — use your Siren!',
    timeLimit: 45,
    weather: 'clear',
    night: false,
    returnToHospital: false,
    tutorial: 'SIREN BOOST: Press SPACE to blast your siren! Nearby civilian cars slow down and yield, opening a fast lane.',
    hospital: { x: 60, y: 265, w: 92, h: 76 },
    start: { x: 185, y: 305, angle: 0 },
    emergencies: [{ x: 895, y: 305, label: 'Highway Pileup' }],
    roads: [
      { x: 150, y: 80, w: 780, h: 76 },
      { x: 150, y: 265, w: 780, h: 82 },
      { x: 150, y: 460, w: 780, h: 76 },
      { x: 150, y: 80, w: 76, h: 456 },
      { x: 430, y: 80, w: 76, h: 456 },
      { x: 680, y: 80, w: 76, h: 456 },
      { x: 854, y: 80, w: 76, h: 456 },
    ],
    buildings: [
      { x: 250, y: 175, w: 155, h: 70, color: '#1e293b', roof: '#334155', label: 'TOWER 1' },
      { x: 530, y: 175, w: 125, h: 70, color: '#312e81', roof: '#4338ca', label: 'TECH HUB' },
      { x: 250, y: 368, w: 155, h: 70, color: '#3f3f46', roof: '#52525b', label: 'GARAGE' },
      { x: 530, y: 368, w: 125, h: 70, color: '#1e293b', roof: '#334155', label: 'TOWER 2' },
    ],
    cones: [
      { x: 560, y: 282, w: 36, h: 48 },
    ],
    puddles: [],
    fires: [],
    lights: [
      { x: 468, y: 306, period: 4.5, offset: 0 },
      { x: 718, y: 118, period: 4.5, offset: 2.2 },
    ],
    trains: [],
    traffic: [
      { x: 260, y: 100, vx: 165, vy: 0, minX: 180, maxX: 890, color: '#60a5fa' },
      { x: 680, y: 124, vx: -155, vy: 0, minX: 180, maxX: 890, color: '#f472b6' },
      { x: 320, y: 285, vx: 175, vy: 0, minX: 180, maxX: 890, color: '#fbbf24' },
      { x: 760, y: 322, vx: -165, vy: 0, minX: 180, maxX: 890, color: '#34d399' },
      { x: 300, y: 485, vx: 150, vy: 0, minX: 180, maxX: 890, color: '#a78bfa' },
      { x: 452, y: 190, vx: 0, vy: 150, minY: 110, maxY: 500, color: '#fb923c' },
      { x: 702, y: 420, vx: 0, vy: -150, minY: 110, maxY: 500, color: '#38bdf8' },
    ]
  },

  // LEVEL 5: Stormy Night & Hydroplane Puddles
  {
    id: 5,
    name: 'Stormy Night',
    subtitle: 'Low visibility & slippery rain puddles',
    timeLimit: 46,
    weather: 'rain',
    night: true,
    returnToHospital: false,
    tutorial: 'STORM ALERT: Headlights cut through the dark! Avoid deep water puddles—they cause hydroplaning and slow you down.',
    hospital: { x: 70, y: 70, w: 96, h: 72 },
    start: { x: 115, y: 185, angle: 0 },
    emergencies: [{ x: 880, y: 500, label: 'Power Line Down' }],
    roads: [
      { x: 70, y: 150, w: 860, h: 76 },
      { x: 70, y: 320, w: 860, h: 76 },
      { x: 70, y: 470, w: 860, h: 76 },
      { x: 220, y: 150, w: 76, h: 396 },
      { x: 500, y: 150, w: 76, h: 396 },
      { x: 840, y: 150, w: 86, h: 396 },
    ],
    buildings: [
      { x: 315, y: 242, w: 165, h: 62, color: '#1e293b', roof: '#334155', label: 'POWER CO' },
      { x: 595, y: 242, w: 220, h: 62, color: '#0f172a', roof: '#1e293b', label: 'SUBSTATION' },
      { x: 315, y: 408, w: 165, h: 48, color: '#1e293b', roof: '#334155', label: 'SCHOOL' },
      { x: 595, y: 408, w: 220, h: 48, color: '#312e81', roof: '#3730a3', label: 'ARENA' },
    ],
    cones: [
      { x: 518, y: 245, w: 40, h: 46 },
    ],
    puddles: [
      { x: 370, y: 188, r: 32 },
      { x: 690, y: 188, r: 34 },
      { x: 390, y: 358, r: 32 },
      { x: 700, y: 508, r: 34 },
    ],
    fires: [],
    lights: [],
    trains: [],
    traffic: [
      { x: 620, y: 170, vx: -145, vy: 0, minX: 110, maxX: 890, color: '#38bdf8' },
      { x: 280, y: 340, vx: 150, vy: 0, minX: 110, maxX: 890, color: '#fbbf24' },
      { x: 245, y: 420, vx: 0, vy: -135, minY: 180, maxY: 510, color: '#f472b6' },
    ]
  },

  // LEVEL 6: Twin Emergencies
  {
    id: 6,
    name: 'Twin Emergencies',
    subtitle: 'Plan the optimal order to reach 2 sites',
    timeLimit: 52,
    weather: 'clear',
    night: false,
    returnToHospital: false,
    tutorial: 'MULTI-DISPATCH: Two emergencies active! Pick the closest/fastest safe order to rescue both patients in time.',
    hospital: { x: 452, y: 270, w: 96, h: 76 },
    start: { x: 500, y: 395, angle: -Math.PI / 2 },
    emergencies: [
      { x: 120, y: 120, label: 'North Call' },
      { x: 880, y: 500, label: 'South Call' },
    ],
    roads: [
      { x: 70, y: 80, w: 860, h: 76 },
      { x: 70, y: 230, w: 360, h: 76 },
      { x: 570, y: 230, w: 360, h: 76 },
      { x: 70, y: 370, w: 860, h: 76 },
      { x: 70, y: 470, w: 860, h: 76 },
      { x: 70, y: 80, w: 76, h: 466 },
      { x: 300, y: 80, w: 76, h: 466 },
      { x: 640, y: 80, w: 76, h: 466 },
      { x: 854, y: 80, w: 76, h: 466 },
    ],
    buildings: [
      { x: 165, y: 170, w: 115, h: 46, color: '#334155', roof: '#475569', label: 'HOMES' },
      { x: 735, y: 170, w: 100, h: 46, color: '#3f3f46', roof: '#52525b', label: 'MARKET' },
      { x: 165, y: 315, w: 115, h: 42, color: '#1e293b', roof: '#334155', label: 'LIBRARY' },
      { x: 735, y: 315, w: 100, h: 42, color: '#312e81', roof: '#4338ca', label: 'HOTEL' },
    ],
    cones: [
      { x: 185, y: 95, w: 42, h: 46 },
      { x: 760, y: 385, w: 42, h: 46 },
    ],
    puddles: [
      { x: 480, y: 118, r: 28 },
    ],
    fires: [],
    lights: [
      { x: 338, y: 408, period: 4.5, offset: 0 },
      { x: 678, y: 118, period: 4.5, offset: 2.2 },
    ],
    trains: [],
    traffic: [
      { x: 250, y: 100, vx: 155, vy: 0, minX: 110, maxX: 890, color: '#38bdf8' },
      { x: 700, y: 390, vx: -165, vy: 0, minX: 110, maxX: 890, color: '#fbbf24' },
      { x: 874, y: 200, vx: 0, vy: 150, minY: 110, maxY: 510, color: '#f472b6' },
      { x: 92, y: 400, vx: 0, vy: -145, minY: 110, maxY: 510, color: '#34d399' },
    ]
  },

  // LEVEL 7: Railway Crossing
  {
    id: 7,
    name: 'Railway Crossing',
    subtitle: 'Watch for high-speed trains on the tracks!',
    timeLimit: 45,
    weather: 'clear',
    night: false,
    returnToHospital: false,
    tutorial: 'TRAIN CROSSING: Flashing red bells warn of an approaching train! Cross only when clear or take the far loop.',
    hospital: { x: 60, y: 270, w: 92, h: 76 },
    start: { x: 180, y: 310, angle: 0 },
    emergencies: [{ x: 890, y: 310, label: 'Station Injury' }],
    roads: [
      { x: 145, y: 80, w: 785, h: 76 },
      { x: 145, y: 272, w: 785, h: 76 },
      { x: 145, y: 464, w: 785, h: 76 },
      { x: 145, y: 80, w: 76, h: 460 },
      { x: 350, y: 80, w: 76, h: 460 },
      { x: 660, y: 80, w: 76, h: 460 },
      { x: 854, y: 80, w: 76, h: 460 },
    ],
    buildings: [
      { x: 240, y: 175, w: 95, h: 75, color: '#334155', roof: '#475569', label: 'FREIGHT' },
      { x: 560, y: 175, w: 85, h: 75, color: '#3f3f46', roof: '#52525b', label: 'SIGNAL' },
      { x: 240, y: 368, w: 95, h: 75, color: '#1e293b', roof: '#334155', label: 'YARD' },
      { x: 560, y: 368, w: 85, h: 75, color: '#312e81', roof: '#4338ca', label: 'STATION' },
    ],
    cones: [
      { x: 368, y: 190, w: 40, h: 44 },
      { x: 678, y: 385, w: 40, h: 44 },
    ],
    puddles: [],
    fires: [],
    lights: [],
    trains: [
      { x: 495, period: 6.5, speed: 560, length: 240 } // Vertical rail line at x=495
    ],
    traffic: [
      { x: 240, y: 100, vx: 150, vy: 0, minX: 180, maxX: 890, color: '#fbbf24' },
      { x: 760, y: 485, vx: -155, vy: 0, minX: 180, maxX: 890, color: '#38bdf8' },
    ]
  },

  // LEVEL 8: Hazmat & Fire Zones
  {
    id: 8,
    name: 'Industrial Fire',
    subtitle: 'Avoid active fire zones & toxic spills',
    timeLimit: 48,
    weather: 'clear',
    night: false,
    returnToHospital: false,
    tutorial: 'HAZMAT ALERT: Fire zones deal rapid damage! Route around the flames and oil slicks.',
    hospital: { x: 65, y: 490, w: 92, h: 72 },
    start: { x: 115, y: 430, angle: -Math.PI / 2 },
    emergencies: [
      { x: 880, y: 115, label: 'Refinery Burn' },
      { x: 880, y: 495, label: 'Dock Rescue' },
    ],
    roads: [
      { x: 75, y: 75, w: 855, h: 76 },
      { x: 75, y: 265, w: 855, h: 76 },
      { x: 75, y: 460, w: 855, h: 76 },
      { x: 75, y: 75, w: 76, h: 461 },
      { x: 340, y: 75, w: 76, h: 461 },
      { x: 610, y: 75, w: 76, h: 461 },
      { x: 854, y: 75, w: 76, h: 461 },
    ],
    buildings: [
      { x: 170, y: 170, w: 150, h: 72, color: '#451a03', roof: '#78350f', label: 'TANK A' },
      { x: 435, y: 170, w: 155, h: 72, color: '#3f3f46', roof: '#52525b', label: 'PLANT' },
      { x: 705, y: 170, w: 130, h: 72, color: '#451a03', roof: '#78350f', label: 'TANK B' },
      { x: 170, y: 360, w: 150, h: 75, color: '#1e293b', roof: '#334155', label: 'CARGO' },
      { x: 435, y: 360, w: 155, h: 75, color: '#3f3f46', roof: '#52525b', label: 'DOCKS' },
    ],
    cones: [
      { x: 358, y: 185, w: 40, h: 44 },
    ],
    puddles: [
      { x: 490, y: 498, r: 30 },
      { x: 230, y: 113, r: 28 },
    ],
    fires: [
      { x: 510, y: 303, r: 34 },
      { x: 765, y: 113, r: 30 },
      { x: 648, y: 398, r: 30 },
    ],
    lights: [],
    trains: [],
    traffic: [
      { x: 240, y: 285, vx: 155, vy: 0, minX: 110, maxX: 890, color: '#fb923c' },
      { x: 740, y: 95, vx: -155, vy: 0, minX: 110, maxX: 890, color: '#fbbf24' },
    ]
  },

  // LEVEL 9: Hospital Return Run
  {
    id: 9,
    name: 'Critical Return',
    subtitle: 'Pick up the patient and rush back to Hospital!',
    timeLimit: 55,
    weather: 'rain',
    night: false,
    returnToHospital: true,
    tutorial: 'ROUND TRIP: Reach the critical patient, then race back to the Hospital Emergency Bay before time runs out!',
    hospital: { x: 65, y: 270, w: 96, h: 80 },
    start: { x: 190, y: 310, angle: 0 },
    emergencies: [{ x: 880, y: 115, label: 'Critical Trauma' }],
    roads: [
      { x: 155, y: 75, w: 775, h: 76 },
      { x: 155, y: 270, w: 775, h: 80 },
      { x: 155, y: 465, w: 775, h: 76 },
      { x: 155, y: 75, w: 76, h: 466 },
      { x: 400, y: 75, w: 76, h: 466 },
      { x: 650, y: 75, w: 76, h: 466 },
      { x: 854, y: 75, w: 76, h: 466 },
    ],
    buildings: [
      { x: 250, y: 170, w: 130, h: 78, color: '#1e293b', roof: '#334155', label: 'PLAZA' },
      { x: 495, y: 170, w: 135, h: 78, color: '#312e81', roof: '#4338ca', label: 'COURT' },
      { x: 745, y: 170, w: 90, h: 78, color: '#3f3f46', roof: '#52525b', label: 'HOTEL' },
      { x: 250, y: 368, w: 130, h: 78, color: '#334155', roof: '#475569', label: 'PARK' },
      { x: 495, y: 368, w: 135, h: 78, color: '#1e293b', roof: '#334155', label: 'THEATER' },
    ],
    cones: [
      { x: 540, y: 286, w: 42, h: 48 },
    ],
    puddles: [
      { x: 310, y: 113, r: 30 },
      { x: 560, y: 503, r: 32 },
    ],
    fires: [
      { x: 688, y: 210, r: 28 },
    ],
    lights: [
      { x: 438, y: 310, period: 4.5, offset: 0 },
      { x: 688, y: 113, period: 4.5, offset: 2.2 },
    ],
    trains: [],
    traffic: [
      { x: 260, y: 95, vx: 165, vy: 0, minX: 190, maxX: 890, color: '#38bdf8' },
      { x: 760, y: 305, vx: -175, vy: 0, minX: 190, maxX: 890, color: '#fbbf24' },
      { x: 320, y: 485, vx: 165, vy: 0, minX: 190, maxX: 890, color: '#f472b6' },
      { x: 422, y: 200, vx: 0, vy: 155, minY: 110, maxY: 505, color: '#34d399' },
    ]
  },

  // LEVEL 10: Grand City Finale — Code Red
  {
    id: 10,
    name: 'Code Red Finale',
    subtitle: '2 Emergencies + Train + Storm Night + Hospital Return',
    timeLimit: 68,
    weather: 'rain',
    night: true,
    returnToHospital: true,
    tutorial: 'CODE RED FINALE: Rescue BOTH patients and return to the Hospital! Use your Siren Boost and master every hazard.',
    hospital: { x: 65, y: 270, w: 96, h: 80 },
    start: { x: 190, y: 310, angle: 0 },
    emergencies: [
      { x: 880, y: 110, label: 'North Tower' },
      { x: 880, y: 505, label: 'South Bridge' },
    ],
    roads: [
      { x: 155, y: 75, w: 775, h: 76 },
      { x: 155, y: 270, w: 775, h: 80 },
      { x: 155, y: 465, w: 775, h: 76 },
      { x: 155, y: 75, w: 76, h: 466 },
      { x: 360, y: 75, w: 76, h: 466 },
      { x: 670, y: 75, w: 76, h: 466 },
      { x: 854, y: 75, w: 76, h: 466 },
    ],
    buildings: [
      { x: 250, y: 170, w: 92, h: 78, color: '#1e293b', roof: '#334155', label: 'METRO' },
      { x: 560, y: 170, w: 92, h: 78, color: '#312e81', roof: '#4338ca', label: 'CITY HALL' },
      { x: 250, y: 368, w: 92, h: 78, color: '#3f3f46', roof: '#52525b', label: 'ARCHIVE' },
      { x: 560, y: 368, w: 92, h: 78, color: '#451a03', roof: '#78350f', label: 'FACTORY' },
    ],
    cones: [
      { x: 378, y: 190, w: 40, h: 44 },
      { x: 688, y: 388, w: 40, h: 44 },
    ],
    puddles: [
      { x: 280, y: 113, r: 28 },
      { x: 785, y: 503, r: 28 },
    ],
    fires: [
      { x: 605, y: 310, r: 28 },
    ],
    lights: [
      { x: 398, y: 310, period: 4.5, offset: 0 },
      { x: 708, y: 113, period: 4.5, offset: 2.2 },
    ],
    trains: [
      { x: 500, period: 7.0, speed: 580, length: 240 }
    ],
    traffic: [
      { x: 260, y: 95, vx: 170, vy: 0, minX: 190, maxX: 890, color: '#38bdf8' },
      { x: 760, y: 305, vx: -180, vy: 0, minX: 190, maxX: 890, color: '#fbbf24' },
      { x: 320, y: 485, vx: 170, vy: 0, minX: 190, maxX: 890, color: '#f472b6' },
      { x: 874, y: 210, vx: 0, vy: 160, minY: 110, maxY: 505, color: '#34d399' },
      { x: 175, y: 410, vx: 0, vy: -155, minY: 110, maxY: 505, color: '#a78bfa' },
    ]
  }
];

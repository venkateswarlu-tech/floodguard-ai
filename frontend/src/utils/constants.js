export const RISK_LEVELS = {
  SAFE: {
    label: 'SAFE',
    badgeClass: 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30',
    dotClass: 'bg-emerald-400',
    color: '#34D399',
    description: 'Water levels nominal. No flood hazard detected.'
  },
  WATCH: {
    label: 'WATCH',
    badgeClass: 'bg-amber-950/60 text-amber-300 border border-amber-500/30',
    dotClass: 'bg-amber-400',
    color: '#EAB308',
    description: 'Advisory threshold reached. Flow and precipitation being tracked.'
  },
  HIGH_RISK: {
    label: 'HIGH RISK',
    badgeClass: 'bg-orange-950/60 text-orange-300 border border-orange-500/30',
    dotClass: 'bg-orange-400',
    color: '#EA7C3C',
    description: 'Approaching crest limit. Flood barriers and crews should stage.'
  },
  CRITICAL: {
    label: 'CRITICAL',
    badgeClass: 'bg-rose-950/70 text-rose-200 border border-rose-500/40',
    dotClass: 'bg-rose-400 animate-ping-slow',
    color: '#E55353',
    description: 'Emergency breach in progress! Immediate multi-agency deployment required.'
  }
};

export const STATION_TYPES = {
  RIVER: { label: 'River Basin', icon: 'Waves', color: '#5BB8D4' },
  DRAIN: { label: 'Storm Culvert', icon: 'GitCommit', color: '#8FB5B0' },
  CANAL: { label: 'Drainage Canal', icon: 'Maximize2', color: '#7AA7C7' },
  UNDERPASS: { label: 'Highway Underpass', icon: 'ShieldAlert', color: '#EA7C3C' },
  ESTUARY: { label: 'Tidal Estuary', icon: 'Anchor', color: '#34D399' }
};

export const SCENARIOS = [
  { id: 'NORMAL', label: '🌤️ Normal Weather', desc: 'Standard dry/mild conditions with nominal water levels.' },
  { id: 'HEAVY_STORM', label: '🌧️ Heavy Rain Storm', desc: 'Sustained 40mm/h downpour causing river and canal elevation.' },
  { id: 'FLASH_FLOOD', label: '⚡ Flash Flood Surge', desc: 'Sudden high-intensity cloudburst breaching urban culvert thresholds.' },
  { id: 'SENSOR_FAULT', label: '⚠️ Sensor Glitch / Fault', desc: 'Simulate LoRa packet loss and sonar drift on Station ST-003.' },
  { id: 'RECOVERY', label: '🌈 Post-Storm Drainage', desc: 'Storm recedes. Gravity discharge and auxiliary pumps lower water levels.' }
];

export const RESPONSE_ACTION_TYPES = [
  { id: 'BARRIER_DEPLOYMENT', label: 'Hydraulic Barrier Deployment', team: 'Civil Defense Rapid Team' },
  { id: 'PUMP_ACTIVATION', label: 'Auxiliary High-Volume Pump Start', team: 'Drainage & Pump Operations' },
  { id: 'SANDBAG_DISPATCH', label: 'Mobile Sandbag Reinforcement', team: 'Public Works Division' },
  { id: 'TRAFFIC_DIVERSION', label: 'Traffic & Underpass Detour Signage', team: 'Metro Police & Traffic Control' },
  { id: 'PUBLIC_EVACUATION_WARNING', label: 'Public Siren & Cell Broadcast Advisory', team: 'Emergency Operations Center' },
  { id: 'DEBRIS_CLEARANCE', label: 'Trash Grate & Culvert Clearing', team: 'Drainage Maintenance Unit' },
  { id: 'SENSOR_CALIBRATION', label: 'IoT Sensor Calibration & Hardware Inspection', team: 'Field IoT Engineering' }
];

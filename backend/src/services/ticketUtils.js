const departmentMap = {
  water: 'Water & Sanitation',
  'water & sanitation': 'Water & Sanitation',
  roads: 'Roads & Infrastructure',
  'roads & infrastructure': 'Roads & Infrastructure',
  electricity: 'Electricity',
  streetlight: 'Electricity',
  garbage: 'Waste Management',
  'waste management': 'Waste Management',
  'public safety': 'Public Safety',
  stormwater: 'Stormwater Management',
};

const slaHoursByCategory = {
  water: 48,
  'water & sanitation': 48,
  roads: 72,
  'roads & infrastructure': 72,
  electricity: 24,
  streetlight: 24,
  garbage: 36,
  'waste management': 36,
  'public safety': 24,
  stormwater: 72,
};

export const getDepartment = (category) => {
  if (!category) return 'General Services';
  return departmentMap[category.toLowerCase().trim()] || 'General Services';
};

export const getSlaHours = (category) => {
  if (!category) return 72;
  return slaHoursByCategory[category.toLowerCase().trim()] || 72;
};

const cityBounds = {
  minLat: 17.650,
  maxLat: 17.750,
  minLng: 83.180,
  maxLng: 83.320,
};

const hashString = (value) => {
  return Array.from(value || 'unknown').reduce((sum, char) => sum + char.charCodeAt(0), 0);
};

export const getCoordinates = (location) => {
  const seed = hashString(location || 'unknown');
  const latRatio = ((seed * 37) % 1000) / 1000;
  const lngRatio = ((seed * 73) % 1000) / 1000;

  return {
    latitude: cityBounds.minLat + latRatio * (cityBounds.maxLat - cityBounds.minLat),
    longitude: cityBounds.minLng + lngRatio * (cityBounds.maxLng - cityBounds.minLng),
  };
};

const keywordDepartmentMap = [
  {
    keywords: ['water', 'pipe', 'leak', 'burst', 'sanitation', 'sewer', 'drain', 'plumbing', 'faucet', 'tap', 'hydrant'],
    department: 'Water & Sanitation'
  },
  {
    keywords: ['road', 'pothole', 'street', 'infrastructure', 'pavement', 'sidewalk', 'highway', 'bridge', 'paving', 'tar'],
    department: 'Roads & Infrastructure'
  },
  {
    keywords: ['electricity', 'streetlight', 'wire', 'power', 'outage', 'blackout', 'transformer', 'fuse', 'bulb', 'cable', 'voltage'],
    department: 'Electricity'
  },
  {
    keywords: ['garbage', 'waste', 'trash', 'management', 'litter', 'rubbish', 'dumpster', 'bin', 'dump', 'refuse', 'dirty'],
    department: 'Waste Management'
  },
  {
    keywords: ['safety', 'police', 'crime', 'hazard', 'emergency', 'fire', 'danger', 'security', 'theft', 'robbery', 'harassment'],
    department: 'Public Safety'
  },
  {
    keywords: ['stormwater', 'flooding', 'flood', 'monsoon', 'rain', 'drainage', 'gutter', 'culvert'],
    department: 'Stormwater Management'
  }
];

export const getDepartmentSmartly = (description, category) => {
  const descLower = (description || '').toLowerCase();
  
  for (const mapping of keywordDepartmentMap) {
    for (const keyword of mapping.keywords) {
      if (descLower.includes(keyword)) {
        return mapping.department;
      }
    }
  }

  return getDepartment(category);
};

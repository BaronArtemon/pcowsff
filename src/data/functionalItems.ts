// Functional Items Database - Products tagged with functional categories
// Based on db_items_functional_tags_v1.json

export interface FunctionalItem {
  name: string;
  brand: string;
  section: string;
  classification: string;
  system_group: string;
  role: string;
  subsystem: string;
  unit_price_aed: number;
  price_source: string | null;
  confidence_score: number;
  factcheck_comments: string | null;
  suggested_changes_json: string;
  internet_reference: string | null;
  functional_tags: string[];  // e.g., ["Smart Lighting/Dimming", "Climate Control (HVAC)/FCU Control"]
  functional_categories: string[];  // e.g., ["Smart Lighting", "Climate Control (HVAC)"]
}

// Function categories matching the PDF classification
export const FUNCTION_CATEGORIES = [
  'Smart Lighting',
  'Climate Control (HVAC)',
  'Automated Curtains & Blinds',
  'Control Interfaces',
  'Security & Access',
  'Audio / Video',
  'Standard Electrical',
  'Network',
  'Special Function'
] as const;

export type FunctionCategory = typeof FUNCTION_CATEGORIES[number];

// Sub-functions per category (from PDF)
export const FUNCTION_SUBCATEGORIES: Record<string, string[]> = {
  'Smart Lighting': [
    'DALI Smart Lighting',
    'Dimming',
    'Lighting Scenes',
    'Motion / Presence Lighting',
    'On/Off Lighting Control'
  ],
  'Climate Control (HVAC)': [
    'Fan Coil Unit (FCU) Control',
    'VRF Zone Control',
    'Thermostats / Room Controllers',
    'Touch Panel HVAC Control',
    'Exhaust fan',
    'Fresh Air System',
    'FCU Unit',
    'Dehumidifier',
    'Air Purifier',
    'Ultrafiltration'
  ],
  'Automated Curtains & Blinds': [
    'Curtains Automation',
    'Blinds Automation',
    'Group Control',
    'Conditional Automation'
  ],
  'Control Interfaces': [
    'Smart Keypads / Wall Buttons',
    'Wall Touch Panels',
    'In-Wall Tablet',
    'Smartphone Control',
    'HomeKit Integration'
  ],
  'Security & Access': [
    'Smart Door Lock',
    'CCTV Cameras',
    'Video Storage (HDD/NVR)',
    'Intercom',
    'Access Controller',
    'Motion sensor Security',
    'Video Doorbell',
    'Door/Window sensor'
  ],
  'Audio / Video': [
    'Audio Zones Controll',
    'Multi room audio',
    'Home cinema',
    'Ceiling Speakers',
    'Wall speakers',
    'Standing speakers'
  ],
  'Standard Electrical': [
    'Unified Design'
  ],
  'Network': [
    'Access Points',
    'Network switch',
    'Routers'
  ],
  'Special Function': [
    'Irrigation',
    'Pool Control',
    'Sauna',
    'Other'
  ]
};

// Embedded database - will be populated from JSON
let functionalItemsDatabase: FunctionalItem[] = [];

// Load the database from the embedded data
export const loadFunctionalItemsDatabase = (data: any[]): FunctionalItem[] => {
  functionalItemsDatabase = data.map(item => ({
    name: item.name || '',
    brand: item.brand || 'Unknown',
    section: item.section || '',
    classification: item.classification || '',
    system_group: item.system_group || '',
    role: item.role || '',
    subsystem: item.subsystem || '',
    unit_price_aed: typeof item.unit_price_aed === 'number' ? item.unit_price_aed : 0,
    price_source: item.price_source && !Number.isNaN(item.price_source) ? item.price_source : null,
    confidence_score: typeof item.confidence_score === 'number' ? item.confidence_score : 0,
    factcheck_comments: item.factcheck_comments && !Number.isNaN(item.factcheck_comments) ? item.factcheck_comments : null,
    suggested_changes_json: item.suggested_changes_json || '{}',
    internet_reference: item.internet_reference && !Number.isNaN(item.internet_reference) ? item.internet_reference : null,
    functional_tags: Array.isArray(item.functional_tags) ? item.functional_tags : [],
    functional_categories: Array.isArray(item.functional_categories) ? item.functional_categories : []
  }));
  return functionalItemsDatabase;
};

// Get all items in the database
export const getAllFunctionalItems = (): FunctionalItem[] => {
  return functionalItemsDatabase;
};

// Get items by functional category (e.g., "Smart Lighting")
export const getItemsByCategory = (category: string): FunctionalItem[] => {
  return functionalItemsDatabase.filter(item => 
    item.functional_categories.some(cat => 
      cat.toLowerCase().includes(category.toLowerCase()) ||
      category.toLowerCase().includes(cat.toLowerCase())
    )
  );
};

// Get items by specific functional tag (e.g., "Smart Lighting/Dimming")
export const getItemsByTag = (tag: string): FunctionalItem[] => {
  return functionalItemsDatabase.filter(item =>
    item.functional_tags.some(t => 
      t.toLowerCase().includes(tag.toLowerCase()) ||
      tag.toLowerCase().includes(t.toLowerCase())
    )
  );
};

// Get items matching any of the provided tags
export const getItemsByTags = (tags: string[]): FunctionalItem[] => {
  if (tags.length === 0) return [];
  return functionalItemsDatabase.filter(item =>
    item.functional_tags.some(itemTag =>
      tags.some(searchTag => 
        itemTag.toLowerCase().includes(searchTag.toLowerCase()) ||
        searchTag.toLowerCase().includes(itemTag.toLowerCase())
      )
    )
  );
};

// Search items by name or brand
export const searchItems = (query: string): FunctionalItem[] => {
  const lowerQuery = query.toLowerCase();
  return functionalItemsDatabase.filter(item =>
    item.name.toLowerCase().includes(lowerQuery) ||
    item.brand.toLowerCase().includes(lowerQuery)
  );
};

// Get unique categories from the database
export const getUniqueCategories = (): string[] => {
  const categories = new Set<string>();
  functionalItemsDatabase.forEach(item => {
    item.functional_categories.forEach(cat => categories.add(cat));
  });
  return Array.from(categories).sort();
};

// Get unique tags from the database
export const getUniqueTags = (): string[] => {
  const tags = new Set<string>();
  functionalItemsDatabase.forEach(item => {
    item.functional_tags.forEach(tag => tags.add(tag));
  });
  return Array.from(tags).sort();
};

// Convert FunctionalItem to CsvProduct format for compatibility
export const functionalItemToCsvProduct = (item: FunctionalItem): any => {
  return {
    ID: item.classification,
    Name: item.name,
    SKU: `${item.brand.toLowerCase().replace(/\s+/g, '')}|${item.classification}`,
    Brand: item.brand,
    Category: item.section,
    "Retail Price AED": item.unit_price_aed,
    Description: `${item.name} - ${item.role}`,
    SpecType: item.classification,
    functional_tags: item.functional_tags,
    functional_categories: item.functional_categories
  };
};

// Map estimate section IDs to functional categories
export const SECTION_TO_CATEGORY_MAP: Record<string, string[]> = {
  'lighting': ['Smart Lighting'],
  'shading': ['Automated Curtains & Blinds'],
  'hvac': ['Climate Control (HVAC)'],
  'sensors': ['Security & Access', 'Smart Lighting'],
  'ui': ['Control Interfaces'],
  'audio': ['Audio / Video', 'Audio '],
  'network': ['Network'],
  'electrical': ['Standard Electrical'],
  'infra': ['Special Function']
};

// Get items for an estimate section
export const getItemsForSection = (sectionId: string): FunctionalItem[] => {
  const categories = SECTION_TO_CATEGORY_MAP[sectionId] || [];
  if (categories.length === 0) return functionalItemsDatabase;
  
  return functionalItemsDatabase.filter(item =>
    item.functional_categories.some(cat =>
      categories.some(searchCat => 
        cat.toLowerCase().includes(searchCat.toLowerCase()) ||
        searchCat.toLowerCase().includes(cat.toLowerCase())
      )
    )
  );
};

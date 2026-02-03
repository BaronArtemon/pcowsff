
import { CsvProduct } from "../types";

/**
 * Parses the technical_json string and prepares compatibility aliases
 */
export const ensureParsed = (product: CsvProduct): any => {
  if (product.parsedTechnical) return product.parsedTechnical;
  
  try {
    const tech = JSON.parse(product.technical_json || '{}');
    product.parsedTechnical = tech;
    
    // UI mapping aliases
    product.SKU = product.item_key;
    product.Name = product.name;
    product.Brand = product.brand || tech.meta?.brand || 'Generic';
    product.Description = tech.meta?.classification || product.subsystem;
    
    return tech;
  } catch (e) {
    product.parsedTechnical = {};
    return {};
  }
};

/**
 * Intelligent capacity extraction from nested JSON
 */
export const getProductCapacity = (product: CsvProduct): number => {
  const tech = ensureParsed(product);
  const cap = tech.capacity || {};
  
  // Sequence of priority for smart home hardware capacities
  return Number(
    cap.channels || 
    cap.outputs || 
    cap.dali_max_addresses_total || 
    cap.bus_current_mA || 
    cap.zones_max || 
    1
  );
};


import Papa from 'papaparse';
import { CatalogProduct, CatalogProductSchema } from '../types';

export const loadCatalogFromUrl = async (url: string): Promise<CatalogProduct[]> => {
  try {
    const response = await fetch(url);
    const csvText = await response.text();
    return parseCatalogCsv(csvText);
  } catch (e) {
    console.warn("Failed to load default catalog:", e);
    return [];
  }
};

export const parseCatalogCsv = (csvText: string): Promise<CatalogProduct[]> => {
  return new Promise<CatalogProduct[]>((resolve) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        const parsed: CatalogProduct[] = [];
        results.data.forEach((row: any) => {
          // Normalize numeric fields
          const safeFloat = (v: any) => {
             if (!v) return undefined;
             if (typeof v === 'number') return v;
             const cleaned = String(v).replace(/,/g, '');
             const f = parseFloat(cleaned);
             return isNaN(f) ? undefined : f;
          };

          const product: any = {
            sku: row['SKU']?.trim() || `UNKNOWN-${Math.random().toString(36).substr(2,5)}`,
            name: row['Name']?.trim() || 'Unknown Product',
            brand: row['Brand']?.trim(),
            category: row['Category']?.trim(),
            retailPriceAED: safeFloat(row['Retail Price AED']) ?? null,
            specType: row['SpecType']?.trim(),
            protocol: row['Protocol']?.trim(),
            mount: row['Mount']?.trim(),
            channels: safeFloat(row['Channels']),
            channelsOutput: safeFloat(row['ChannelsOutput']),
            channelsInput: safeFloat(row['ChannelsInput']),
            daliLines: safeFloat(row['DaliLines']),
            daliMaxAddresses: safeFloat(row['DaliMaxAddresses']),
            busCurrent_mA: safeFloat(row['BusCurrent_mA']),
            knxPsuBusOutput_mA: safeFloat(row['KnxPsuBusOutput_mA']),
            maxCurrent_A: safeFloat(row['MaxCurrent_A']),
            specJson: row['SpecJSON'] ? JSON.parse(row['SpecJSON'] || '{}') : undefined
          };

          // Basic validation: must have SKU and Name. Warning for missing Price.
          if (product.sku && product.name) {
             parsed.push(product as CatalogProduct);
          }
        });
        resolve(parsed);
      }
    });
  });
};

import React, { useState, useMemo, useEffect } from 'react';
import { X, Search, Plus, Check, ChevronDown, Package, Tag } from 'lucide-react';
import { CsvProduct, InteractiveLineItem } from '../types';
import { getItemsForSection, FunctionalItem, functionalItemToCsvProduct, FUNCTION_SUBCATEGORIES } from '../data/functionalItems';
import '../data/functionalItemsData';

interface FunctionItemPickerProps {
  sectionId: string;
  sectionTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onAddItems: (items: InteractiveLineItem[]) => void;
  existingItems: InteractiveLineItem[];
  preferredBrands: string[];
}

export const FunctionItemPicker: React.FC<FunctionItemPickerProps> = ({
  sectionId,
  sectionTitle,
  isOpen,
  onClose,
  onAddItems,
  existingItems,
  preferredBrands
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<Map<string, { item: FunctionalItem, qty: number }>>(new Map());
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [filterCategory, setFilterCategory] = useState<string>('all');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Get items for this section
  const sectionItems = useMemo(() => {
    return getItemsForSection(sectionId);
  }, [sectionId]);

  // Filter items based on search and category
  const filteredItems = useMemo(() => {
    let items = sectionItems;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item => 
        item.name.toLowerCase().includes(query) ||
        item.brand.toLowerCase().includes(query) ||
        item.functional_tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    if (filterCategory !== 'all') {
      items = items.filter(item => 
        item.functional_tags.some(tag => tag.includes(filterCategory))
      );
    }

    return items;
  }, [sectionItems, searchQuery, filterCategory]);

  // Group items by functional category
  const groupedItems = useMemo(() => {
    const groups = new Map<string, FunctionalItem[]>();
    
    filteredItems.forEach(item => {
      item.functional_tags.forEach(tag => {
        const category = tag.split('/')[0];
        if (!groups.has(category)) {
          groups.set(category, []);
        }
        // Avoid duplicates in the same category
        if (!groups.get(category)!.find(i => i.name === item.name && i.brand === item.brand)) {
          groups.get(category)!.push(item);
        }
      });
    });

    return groups;
  }, [filteredItems]);

  // Get unique subcategories for filtering
  const availableSubcategories = useMemo(() => {
    const subcats = new Set<string>();
    sectionItems.forEach(item => {
      item.functional_tags.forEach(tag => {
        const parts = tag.split('/');
        if (parts.length > 1) {
          subcats.add(parts[1]);
        }
      });
    });
    return Array.from(subcats).sort();
  }, [sectionItems]);

  const toggleItem = (item: FunctionalItem) => {
    const key = `${item.name}-${item.brand}`;
    const newSelected = new Map(selectedItems);
    
    if (newSelected.has(key)) {
      newSelected.delete(key);
    } else {
      newSelected.set(key, { item, qty: 1 });
    }
    
    setSelectedItems(newSelected);
  };

  const updateItemQty = (item: FunctionalItem, qty: number) => {
    const key = `${item.name}-${item.brand}`;
    if (qty <= 0) {
      const newSelected = new Map(selectedItems);
      newSelected.delete(key);
      setSelectedItems(newSelected);
    } else {
      const newSelected = new Map(selectedItems);
      newSelected.set(key, { item, qty });
      setSelectedItems(newSelected);
    }
  };

  const handleAddSelected = () => {
    const newItems: InteractiveLineItem[] = [];
    
    selectedItems.forEach(({ item, qty }, key) => {
      const csvProduct = functionalItemToCsvProduct(item);
      
      newItems.push({
        id: `catalog-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        sectionId,
        requirementLabel: item.functional_tags[0] || item.name,
        requiredCapacityTotal: qty,
        selectedProduct: csvProduct,
        compatibleProducts: [csvProduct],
        qty: qty,
        calculatedQty: qty,
        metadata: {
          formula: 'Added from Catalog',
          filtering: `Selected: ${item.name} (${item.brand})`,
          isManual: true,
          isFromCatalog: true
        }
      });
    });

    onAddItems(newItems);
    setSelectedItems(new Map());
    onClose();
  };

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const isItemSelected = (item: FunctionalItem) => {
    return selectedItems.has(`${item.name}-${item.brand}`);
  };

  const getItemQty = (item: FunctionalItem) => {
    const selected = selectedItems.get(`${item.name}-${item.brand}`);
    return selected?.qty || 0;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">Add Items from Catalog</h2>
              <p className="text-xs text-slate-500 font-medium">{sectionTitle}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-900 transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="px-6 py-4 border-b border-slate-100 bg-white">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, brand, or function..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            >
              <option value="all">All Functions</option>
              {availableSubcategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500 font-medium">No items found matching your search</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item, index) => {
                const selected = isItemSelected(item);
                const qty = getItemQty(item);
                const isPref = preferredBrands.some(pb => 
                  pb.toLowerCase() === item.brand.toLowerCase()
                );

                return (
                  <div
                    key={`${item.name}-${item.brand}-${index}`}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selected 
                        ? 'border-blue-500 bg-blue-50/50 shadow-sm' 
                        : 'border-slate-100 hover:border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => toggleItem(item)}
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                          selected
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-slate-300 hover:border-blue-400'
                        }`}
                      >
                        {selected && <Check className="w-4 h-4" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-slate-900 text-sm truncate">{item.name}</span>
                          {isPref && (
                            <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded uppercase">
                              Preferred
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="font-medium text-slate-500">{item.brand}</span>
                          <span className="text-slate-300">•</span>
                          <span className="font-bold text-emerald-600">{item.unit_price_aed.toLocaleString()} AED</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {item.functional_tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="text-[10px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                              {tag.split('/')[1] || tag}
                            </span>
                          ))}
                          {item.functional_tags.length > 3 && (
                            <span className="text-[10px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                              +{item.functional_tags.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>

                      {selected && (
                        <div className="flex items-center gap-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Qty:</label>
                          <input
                            type="number"
                            min="1"
                            value={qty}
                            onChange={(e) => updateItemQty(item, parseInt(e.target.value) || 0)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-16 px-2 py-1.5 text-center text-sm font-bold border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
          <div className="text-sm text-slate-600">
            <span className="font-bold text-blue-600">{selectedItems.size}</span> items selected
            {selectedItems.size > 0 && (
              <span className="ml-2">
                (Total: {Array.from(selectedItems.values()).reduce((sum: number, { item, qty }) => sum + item.unit_price_aed * qty, 0).toLocaleString()} AED)
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddSelected}
              disabled={selectedItems.size === 0}
              className="px-5 py-2.5 text-sm font-black text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-blue-600/20"
            >
              <Plus className="w-4 h-4" />
              Add Selected Items
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FunctionItemPicker;

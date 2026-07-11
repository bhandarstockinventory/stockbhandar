/**
 * Unit Conversion Engine — Smart Fractional Pricing System
 *
 * Handles automatic unit conversion and price calculation for loose items.
 * Example: Potato is ₹100/kg. Customer wants 250g → 250g ÷ 1000 = 0.25kg → ₹25.
 *
 * Supports:
 *  - Built-in unit groups: Weight, Volume, Length, Count
 *  - Custom business-defined units (e.g. "Theli" = 250g, "Crate" = 24 pcs)
 *  - Quick-select presets for POS billing
 *  - Formatting helpers for receipts and displays
 */

// ═══════════════════════════════════════════════════════════════════════
// Built-in Unit Groups
// ═══════════════════════════════════════════════════════════════════════

const UNIT_GROUPS = {
  weight: {
    base: 'kg',
    label: 'Weight',
    units: {
      mg:      { factor: 0.000001, label: 'Milligram',  short: 'mg' },
      g:       { factor: 0.001,    label: 'Gram',       short: 'g' },
      kg:      { factor: 1,        label: 'Kilogram',   short: 'kg' },
      quintal: { factor: 100,      label: 'Quintal',    short: 'qtl' },
      tonne:   { factor: 1000,     label: 'Tonne',      short: 't' },
    },
  },
  volume: {
    base: 'L',
    label: 'Volume',
    units: {
      mL: { factor: 0.001, label: 'Millilitre', short: 'mL' },
      L:  { factor: 1,     label: 'Litre',      short: 'L' },
    },
  },
  length: {
    base: 'm',
    label: 'Length',
    units: {
      mm:   { factor: 0.001,   label: 'Millimetre', short: 'mm' },
      cm:   { factor: 0.01,    label: 'Centimetre', short: 'cm' },
      m:    { factor: 1,       label: 'Metre',      short: 'm' },
      ft:   { factor: 0.3048,  label: 'Feet',       short: 'ft' },
      inch: { factor: 0.0254,  label: 'Inch',       short: 'in' },
    },
  },
  count: {
    base: 'pcs',
    label: 'Count',
    units: {
      pcs:   { factor: 1,  label: 'Pieces', short: 'pcs' },
      pair:  { factor: 2,  label: 'Pair',   short: 'pair' },
      dozen: { factor: 12, label: 'Dozen',  short: 'dz' },
    },
  },
};

// Quick-select presets for the POS numpad (per base unit)
const QUICK_SELECTS = {
  kg: [
    { qty: 100,  unit: 'g',  label: '100g' },
    { qty: 250,  unit: 'g',  label: '250g' },
    { qty: 500,  unit: 'g',  label: '500g' },
    { qty: 1,    unit: 'kg', label: '1kg' },
    { qty: 2,    unit: 'kg', label: '2kg' },
    { qty: 5,    unit: 'kg', label: '5kg' },
  ],
  L: [
    { qty: 100,  unit: 'mL', label: '100mL' },
    { qty: 250,  unit: 'mL', label: '250mL' },
    { qty: 500,  unit: 'mL', label: '500mL' },
    { qty: 1,    unit: 'L',  label: '1L' },
    { qty: 2,    unit: 'L',  label: '2L' },
    { qty: 5,    unit: 'L',  label: '5L' },
  ],
  m: [
    { qty: 50,  unit: 'cm', label: '50cm' },
    { qty: 1,   unit: 'm',  label: '1m' },
    { qty: 1.5, unit: 'm',  label: '1.5m' },
    { qty: 2,   unit: 'm',  label: '2m' },
    { qty: 5,   unit: 'm',  label: '5m' },
    { qty: 10,  unit: 'm',  label: '10m' },
  ],
  pcs: [
    { qty: 1,  unit: 'pcs', label: '1' },
    { qty: 2,  unit: 'pcs', label: '2' },
    { qty: 5,  unit: 'pcs', label: '5' },
    { qty: 10, unit: 'pcs', label: '10' },
    { qty: 12, unit: 'pcs', label: '12 (Dz)' },
    { qty: 24, unit: 'pcs', label: '24' },
  ],
};

// ═══════════════════════════════════════════════════════════════════════
// Core Conversion Functions
// ═══════════════════════════════════════════════════════════════════════

/**
 * Find the unit group that contains a given unit key.
 * Searches both built-in and custom units.
 * @param {string} unitKey - e.g. 'g', 'kg', 'mL'
 * @param {Array} customUnits - Array of custom unit objects from DB
 * @returns {{ groupKey: string, group: object } | null}
 */
export function findGroupForUnit(unitKey, customUnits = []) {
  // Search built-in groups first
  for (const [groupKey, group] of Object.entries(UNIT_GROUPS)) {
    if (group.units[unitKey]) {
      return { groupKey, group };
    }
  }

  // Search custom units
  const custom = customUnits.find(u => u.key === unitKey);
  if (custom) {
    const groupKey = custom.group_name;
    const group = UNIT_GROUPS[groupKey];
    if (group) return { groupKey, group };
  }

  return null;
}

/**
 * Get the conversion factor for a unit (built-in or custom).
 * @param {string} unitKey
 * @param {Array} customUnits
 * @returns {number|null} Factor relative to base unit, or null if not found
 */
export function getUnitFactor(unitKey, customUnits = []) {
  // Check built-in
  for (const group of Object.values(UNIT_GROUPS)) {
    if (group.units[unitKey]) {
      return group.units[unitKey].factor;
    }
  }

  // Check custom
  const custom = customUnits.find(u => u.key === unitKey);
  if (custom) return custom.factor;

  return null;
}

/**
 * Convert a quantity from one unit to another within the same group.
 * Returns the original quantity if units are identical or incompatible.
 *
 * @param {number} qty - The quantity to convert
 * @param {string} fromUnit - Source unit key (e.g. 'g')
 * @param {string} toUnit - Target unit key (e.g. 'kg')
 * @param {Array} customUnits - Custom unit definitions
 * @returns {number} Converted quantity
 *
 * @example
 *   convertQuantity(250, 'g', 'kg')    → 0.25
 *   convertQuantity(500, 'mL', 'L')    → 0.5
 *   convertQuantity(6, 'pcs', 'dozen') → 0.5
 */
export function convertQuantity(qty, fromUnit, toUnit, customUnits = []) {
  if (fromUnit === toUnit) return qty;

  const fromFactor = getUnitFactor(fromUnit, customUnits);
  const toFactor = getUnitFactor(toUnit, customUnits);

  if (fromFactor === null || toFactor === null) return qty;

  // Both must be in the same group
  const fromGroup = findGroupForUnit(fromUnit, customUnits);
  const toGroup = findGroupForUnit(toUnit, customUnits);

  if (!fromGroup || !toGroup || fromGroup.groupKey !== toGroup.groupKey) return qty;

  // Convert: fromUnit → baseUnit → toUnit
  return (qty * fromFactor) / toFactor;
}

/**
 * Calculate the line total for a loose/fractional item.
 *
 * @param {number} qty - Quantity entered by cashier (e.g. 250)
 * @param {string} inputUnit - Unit the cashier entered (e.g. 'g')
 * @param {number} pricePerUnit - Price per selling unit (e.g. 100)
 * @param {string} priceUnit - The unit the price is defined in (e.g. 'kg')
 * @param {Array} customUnits - Custom unit definitions
 * @returns {number} Calculated total
 *
 * @example
 *   calcLooseTotal(250, 'g', 100, 'kg')   → 25.00   (250g of ₹100/kg)
 *   calcLooseTotal(500, 'mL', 80, 'L')    → 40.00   (500mL of ₹80/L)
 *   calcLooseTotal(6, 'pcs', 240, 'dozen') → 120.00 (6 pcs of ₹240/dozen)
 */
export function calcLooseTotal(qty, inputUnit, pricePerUnit, priceUnit, customUnits = []) {
  const convertedQty = convertQuantity(qty, inputUnit, priceUnit, customUnits);
  return convertedQty * pricePerUnit;
}

// ═══════════════════════════════════════════════════════════════════════
// Helper Functions
// ═══════════════════════════════════════════════════════════════════════

/**
 * Get all compatible units for a given unit (same group).
 * Includes both built-in and custom units.
 *
 * @param {string} unitKey - e.g. 'kg'
 * @param {Array} customUnits
 * @returns {Array<{ key: string, label: string, short: string, factor: number, isCustom: boolean }>}
 */
export function getCompatibleUnits(unitKey, customUnits = []) {
  const result = findGroupForUnit(unitKey, customUnits);
  if (!result) return [{ key: unitKey, label: unitKey, short: unitKey, factor: 1, isCustom: false }];

  const { groupKey, group } = result;

  // Built-in units
  const units = Object.entries(group.units).map(([key, unit]) => ({
    key,
    label: unit.label,
    short: unit.short,
    factor: unit.factor,
    isCustom: false,
  }));

  // Custom units in this group
  const customs = customUnits
    .filter(u => u.group_name === groupKey)
    .map(u => ({
      key: u.key,
      label: u.label,
      short: u.key,
      factor: u.factor,
      isCustom: true,
    }));

  return [...units, ...customs].sort((a, b) => a.factor - b.factor);
}

/**
 * Get quick-select options for the POS numpad.
 * Returns preset amounts based on the product's selling unit.
 *
 * @param {string} priceUnit - The unit the product is priced in
 * @param {Array} customUnits
 * @returns {Array<{ qty: number, unit: string, label: string }>}
 */
export function getQuickSelectOptions(priceUnit, customUnits = []) {
  // Find the base unit for the group
  const result = findGroupForUnit(priceUnit, customUnits);
  if (!result) return QUICK_SELECTS.pcs || [];

  const baseUnit = result.group.base;
  return QUICK_SELECTS[baseUnit] || QUICK_SELECTS.pcs;
}

/**
 * Format a quantity with its unit for display.
 *
 * @param {number} qty - Quantity value
 * @param {string} unitKey - Unit key
 * @param {Array} customUnits
 * @returns {string} Formatted string, e.g. "250g", "1.5kg", "2 pcs"
 */
export function formatQuantityWithUnit(qty, unitKey, customUnits = []) {
  if (qty === null || qty === undefined) return '';

  // Try to find the short label
  for (const group of Object.values(UNIT_GROUPS)) {
    if (group.units[unitKey]) {
      const short = group.units[unitKey].short;
      // No space for metric abbreviations, space for word units
      const needsSpace = short.length > 2 || ['pcs', 'dz'].includes(short);
      return needsSpace ? `${qty} ${short}` : `${qty}${short}`;
    }
  }

  const custom = customUnits.find(u => u.key === unitKey);
  if (custom) return `${qty} ${custom.label}`;

  return `${qty} ${unitKey}`;
}

/**
 * Format the price-per-unit label for display.
 *
 * @param {number} price
 * @param {string} unitKey
 * @param {Array} customUnits
 * @returns {string} e.g. "₹100/kg", "₹80/L"
 */
export function formatPricePerUnit(price, unitKey, customUnits = []) {
  if (!price || !unitKey) return `₹${(price || 0).toFixed(2)}`;

  const shortLabel = getUnitShortLabel(unitKey, customUnits);
  return `₹${parseFloat(price).toFixed(2)}/${shortLabel}`;
}

/**
 * Get the short label for a unit key.
 * @param {string} unitKey
 * @param {Array} customUnits
 * @returns {string}
 */
export function getUnitShortLabel(unitKey, customUnits = []) {
  for (const group of Object.values(UNIT_GROUPS)) {
    if (group.units[unitKey]) return group.units[unitKey].short;
  }

  const custom = customUnits.find(u => u.key === unitKey);
  if (custom) return custom.key;

  return unitKey;
}

/**
 * Get the full label for a unit key.
 * @param {string} unitKey
 * @param {Array} customUnits
 * @returns {string}
 */
export function getUnitLabel(unitKey, customUnits = []) {
  for (const group of Object.values(UNIT_GROUPS)) {
    if (group.units[unitKey]) return group.units[unitKey].label;
  }

  const custom = customUnits.find(u => u.key === unitKey);
  if (custom) return custom.label;

  return unitKey;
}

/**
 * Check if a unit supports fractional quantities.
 * Weight, volume, and length units naturally support fractions.
 * Count units (pcs, dozen) typically do not.
 *
 * @param {string} unitKey
 * @param {Array} customUnits
 * @returns {boolean}
 */
export function unitSupportsFractions(unitKey, customUnits = []) {
  const result = findGroupForUnit(unitKey, customUnits);
  if (!result) return false;

  // Weight, volume, length → naturally fractional
  return ['weight', 'volume', 'length'].includes(result.groupKey);
}

/**
 * Get all available unit groups with their units, for use in pickers/selectors.
 * Merges custom units into their respective groups.
 *
 * @param {Array} customUnits
 * @returns {Array<{ groupKey: string, label: string, units: Array }>}
 */
export function getAllUnitGroups(customUnits = []) {
  return Object.entries(UNIT_GROUPS).map(([groupKey, group]) => {
    const builtIn = Object.entries(group.units).map(([key, u]) => ({
      key, label: u.label, short: u.short, factor: u.factor, isCustom: false,
    }));

    const custom = customUnits
      .filter(u => u.group_name === groupKey)
      .map(u => ({
        key: u.key, label: u.label, short: u.key, factor: u.factor, isCustom: true,
      }));

    return {
      groupKey,
      label: group.label,
      base: group.base,
      units: [...builtIn, ...custom].sort((a, b) => a.factor - b.factor),
    };
  });
}

/**
 * Get a flat list of all available units (built-in + custom) for dropdowns.
 *
 * @param {Array} customUnits
 * @returns {Array<{ key: string, label: string, group: string }>}
 */
export function getAllUnitsFlat(customUnits = []) {
  const result = [];

  for (const [groupKey, group] of Object.entries(UNIT_GROUPS)) {
    for (const [key, unit] of Object.entries(group.units)) {
      result.push({ key, label: `${unit.label} (${unit.short})`, group: group.label });
    }
  }

  for (const u of customUnits) {
    const group = UNIT_GROUPS[u.group_name];
    result.push({
      key: u.key,
      label: `${u.label} (${u.key}) — Custom`,
      group: group ? group.label : u.group_name,
    });
  }

  return result;
}

export { UNIT_GROUPS, QUICK_SELECTS };

const KEY = 'udp.v4.store.v2';
const YEAR = new Date().getFullYear();

const EMPTY_CAT = () => ({ 
  dailyUsage: [], dailyAmount: [], 
  monthlyUsage: Array(12).fill(0), monthlyAmount: Array(12).fill(0) 
});

const DEFAULT = { 
  year: YEAR, 
  history: {},  // {2024:{elec:{monthlyUsage,monthlyAmount}, ...}}
  usage: {
    elec: EMPTY_CAT(),
    water: EMPTY_CAT(),
    lpg: EMPTY_CAT(),
    ln2: EMPTY_CAT(),
    transformers: {
      'TR#1': EMPTY_CAT(), 'TR#2': EMPTY_CAT(), 'TR#3': EMPTY_CAT(),
      'TR#3-1': EMPTY_CAT(), 'TR#4': EMPTY_CAT(), 'TR#5': EMPTY_CAT(),
    }
  }
};

export function loadStore() {
  let base;
  try { 
    const raw = localStorage.getItem(KEY); 
    base = raw ? JSON.parse(raw) : structuredClone(DEFAULT);
  } catch { 
    base = structuredClone(DEFAULT);
  }
  // migrate & rollover by year
  if (!base.year) base.year = YEAR;
  if (!base.history) base.history = {};
  if (!base.usage?.transformers) {
    base.usage.transformers = { 'TR#1': EMPTY_CAT(), 'TR#2': EMPTY_CAT(), 'TR#3': EMPTY_CAT(), 'TR#3-1': EMPTY_CAT(), 'TR#4': EMPTY_CAT(), 'TR#5': EMPTY_CAT() };
  }
  if (base.year !== YEAR) {
    // archive monthly arrays into history[base.year]
    const snap = (cat) => ({ monthlyUsage: cat.monthlyUsage || Array(12).fill(0), monthlyAmount: cat.monthlyAmount || Array(12).fill(0) });
    base.history[String(base.year)] = {
      elec: snap(base.usage.elec),
      water: snap(base.usage.water),
      lpg: snap(base.usage.lpg),
      ln2: snap(base.usage.ln2),
      transformers: Object.fromEntries(Object.entries(base.usage.transformers).map(([k,v]) => [k, snap(v)]))
    };
    // reset current year data
    const resetCat = (cat) => ({ dailyUsage: [], dailyAmount: [], monthlyUsage: Array(12).fill(0), monthlyAmount: Array(12).fill(0) });
    base.usage.elec = resetCat(base.usage.elec);
    base.usage.water = resetCat(base.usage.water);
    base.usage.lpg = resetCat(base.usage.lpg);
    base.usage.ln2 = resetCat(base.usage.ln2);
    base.usage.transformers = Object.fromEntries(Object.keys(base.usage.transformers).map(k => [k, resetCat(base.usage.transformers[k])]));
    base.year = YEAR;
  }
  return base;
}

export function saveStore(data) { localStorage.setItem(KEY, JSON.stringify(data)) }
export function clearStore() { localStorage.removeItem(KEY) }

const mock = { electricity: 130, water: 1000, lpg: 1800, ln2: 120 };
async function fetchFromEnv(name) {
  const endpoint = import.meta.env[`VITE_TARIFF_${name.toUpperCase()}_URL`];
  if (!endpoint) return null;
  try {
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error('http ' + res.status);
    const data = await res.json();
    return typeof data.unitPrice === 'number' ? data.unitPrice : null;
  } catch { return null }
}
export async function getTariffs() {
  const [e,w,lpg,ln2] = await Promise.all([
    fetchFromEnv('electricity'), fetchFromEnv('water'), fetchFromEnv('lpg'), fetchFromEnv('ln2')
  ]);
  return { electricity: e ?? mock.electricity, water: w ?? mock.water, lpg: lpg ?? mock.lpg, ln2: ln2 ?? mock.ln2, source: (e||w||lpg||ln2) ? 'ENV' : 'MOCK' };
}

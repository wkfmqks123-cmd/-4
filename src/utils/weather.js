const LAT = 37.035;
const LON = 127.330;
const TIMEOUT_MS = 5000;

function withTimeout(p, ms) {
  return Promise.race([
    p, new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')), ms))
  ])
}

export async function fetchWeatherSafe() {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m&timezone=Asia%2FSeoul`;
    const res = await withTimeout(fetch(url), TIMEOUT_MS);
    if (!res.ok) throw new Error('weather http ' + res.status);
    const data = await res.json();
    return { temp: data.current?.temperature_2m ?? null, rh: data.current?.relative_humidity_2m ?? null, ok: true };
  } catch (e) {
    console.warn('Weather fetch failed:', e);
    return { temp: null, rh: null, ok: false };
  }
}

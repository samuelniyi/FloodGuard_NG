const weatherCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export async function geocodeArea(query) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=5&language=en&format=json&countryCode=NG`;




  // const res = await fetch(url);
  // if (!res.ok) throw new Error('Geocoding service failed');
  // const data = await res.json();

const res = await fetch(url);

if (!res.ok) {
  const errorDetails = await res.text();

  console.error('Open-Meteo API error:', {
    status: res.status,
    statusText: res.statusText,
    response: errorDetails
  });

  throw new Error(`Open-Meteo request failed: HTTP ${res.status}`);
}

const data = await res.json();



  if (data.results?.length) {
    return data.results.map((r) => ({
      name: r.name,
      city: r.admin2 || r.admin1 || r.name,
      state: r.admin1 || 'Nigeria',
      latitude: r.latitude,
      longitude: r.longitude,
    }));
  }

  // Fallback to OpenStreetMap Nominatim for neighbourhood names
  const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    query + ', Nigeria'
  )}&countrycodes=ng&format=jsonv2&limit=5`;

  const nomRes = await fetch(nomUrl, {
    headers: { 'User-Agent': 'FloodGuardNG-Assignment/1.0' },
  });
  const nomData = await nomRes.json();

  return nomData.map((item) => ({
    name: item.display_name.split(',')[0].trim(),
    city: 'Nigeria',
    state: 'Nigeria',
    latitude: parseFloat(item.lat),
    longitude: parseFloat(item.lon),
  }));
}

export async function getForecast(lat, lon) {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const hit = weatherCache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.data;
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,precipitation,rain` +
    `&hourly=precipitation,precipitation_probability&forecast_hours=6&timezone=Africa%2FLagos`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Open-Meteo request failed');
  const data = await res.json();

  const next6h = data.hourly?.precipitation || [];
  const total6hMm = next6h.reduce((sum, v) => sum + (v || 0), 0);
  const peak6hMm = Math.max(0, ...next6h);

  const result = {
    currentRainMm: data.current?.precipitation ?? 0,
    temperatureC: data.current?.temperature_2m ?? 0,
    total6hMm: Number(total6hMm.toFixed(2)),
    peak6hMm: Number(peak6hMm.toFixed(2)),
    hourly: next6h,
  };

  weatherCache.set(key, { data: result, expiresAt: Date.now() + CACHE_TTL_MS });
  return result;
}

export function calculateFloodRisk(weather, recentReports) {
  let score = 0;
  if (weather.currentRainMm >= 10) score += 45;
  else if (weather.currentRainMm >= 3) score += 25;

  if (weather.peak6hMm >= 15) score += 35;
  else if (weather.peak6hMm >= 5) score += 20;

  const highReports = recentReports.filter((r) => r.severity === 'High').length;
  score += Math.min(highReports * 20 + recentReports.length * 10, 40);

  if (score >= 60) return { riskLevel: 'High', score: Math.min(score, 100) };
  if (score >= 30) return { riskLevel: 'Medium', score };
  return { riskLevel: 'Low', score };
}
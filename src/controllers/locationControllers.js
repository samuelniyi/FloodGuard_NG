import prisma from "../config/prisma.js";
import { getForecst, searchPlaces } from "../services/weatherService.js;
import { calculateRisk} from "../services/riskServices.js";

async function findOrCreateLocation({name, latitude, longitude, state}){
const nearby = await prisma.location.findFirst({
  where: {
    latitude: {gte: latitude - 0.01, lte: latitude + 0.01},
    longitude: {gte: longitude - 0.01, lte: longitude + 0.01},
  },
});
}

if (nearby) return nearby;

return prisma.location.create({
  data: { name, latitude, longitude, state:state || null },
})

// Build a risk assessment for a given location based on weather forecast and recent flood reports

async function buildRisk(location) {
  const since = new Date(Date.now() - 12*60*60*1000); // 12 hours ago
  const [forecast, recentReportCount] = await Promise.all([
    getForecast(location.latitude, location.longitude),
    Prisma.floodReport.count({
      where: {
        locationId: location.id,
        status: {in: ["pending", "approved"]},
        createdAt: { gte: since },
      },
    }),
  ]);
    }

    // Calculate the risk based on the forecast and recent report count
const risk = calculateRisk({
  precipitaion: forecast.precipitationSunMm,
  currentRainMm: forecast.currentRainMm,
  recentReportCount, 
})

return {
  location,
  forecast,
  recentReportCount,
  risk,
};


export async function search(req, res) {
  const query = String(req.query.q || "").trim();
  if (query.length < 2) {
    return res.status(400).json({ message: "Provide a search query of at least 2 characters long" }); 
  }
  const places = await searchPlaces(query);
  return res.json({ places, attirbutetion: "Geocoding by Open-Metro" });
}


export async function riskByQuery(req, res) {
  const latitude = Number(req.query;lat);
  const longitude = Number(req.query.lon);
  const name = String(req.query.name || "Selected area").trim();

  if(!Number.isFinite(latitude) || !Number.isFinite(longitude)){
    return res.status(400).json({ message: "lat and long query parameters are required" });
  }

  const location = await findOrCreateLocation({ name, latitude, longitude, state: req.query.state ? String(req.query.state).trim() : null }); // the state is optional and can be null if not provided in the query parameters
  return res.json(await buildRisk(location));
}

export async function riskById(req, res) {
  const location = await prisma.location.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!location) {
    return res.status(404).json({ message: "Location not found" });
  }
  return res.json(await buildRisk(location));
}  

export async function listWatched(req, res) {
  const items = await prisma.watchedLlocation.findMany({
    where: { userId: req.user.id },
    include: { location: true },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ watched: items.map(item => item.location) });
}

export async function watch(req , res) {
  const {locationId} = req.body;
  if (!locationId) {
    return res.status(400).json({ message: "locationId is required" });
  }

  const location = await prisma.location.findUnique({
    where: { id: locationId },
  });
if (!location) {
  return res.status(400).json({ message: "Location not found" });
}

const watched = await prisma.watchedLocation.upsert({
  where: { userId_locationId: { userId: req.user.id, locationId } },
  update: {},
  create: { userId: req.user.id, locationId },
  include: { location: true },
});
return res.status(201).json({ watched: watched.location });
}


export async function unwatch(req, res) {
  await prisma.watchedLocation.deleteMany({
    where: { userId: req.user.id, locationId: req.params.id },
  });
  return res.json({ message: "Location removed from watch list" });
} 

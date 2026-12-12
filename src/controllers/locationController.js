
import { prisma } from '../utils/prisma.js';

import {
  calculateFloodRisk,
  geocodeArea,
  getForecast
} from '../services/weatherService.js';

export const searchLocations = async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();

    if (q.length < 2) {
      return res.status(400).json({
        error: 'Query "q" must be at least 2 chars'
      });
    }

    const results = await geocodeArea(q);

    res.json({ query: q, results });

  } catch (err) {
    console.error('Location search error:', err);
    res.status(502).json({
      error: 'Location search failed'
    });
  }
};

export const getLocationRisk = async (req, res) => {
  try {
    let lat = Number(req.query.lat);
    let lon = Number(req.query.lon);
    let areaName = String(req.query.q || 'Selected Area');

    if (req.query.q && (!Number.isFinite(lat) || !Number.isFinite(lon))) {
      const places = await geocodeArea(String(req.query.q));

      if (!places.length) {
        return res.status(404).json({
          error: 'Location not found'
        });
      }

      lat = places[0].latitude;
      lon = places[0].longitude;
      areaName = places[0].name;
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return res.status(400).json({
        error: 'Provide ?q=Area or ?lat=...&lon=...'
      });
    }

    const since = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    );

    const recentReports = await prisma.floodReport.findMany({
      where: {
        createdAt: { gte: since },
        status: { in: ['pending', 'verified'] },
        latitude: {
          gte: lat - 0.1,
          lte: lat + 0.1
        },
        longitude: {
          gte: lon - 0.1,
          lte: lon + 0.1
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const weather = await getForecast(lat, lon);

    const risk = calculateFloodRisk(
      weather,
      recentReports
    );

    res.json({
      areaName,
      latitude: lat,
      longitude: lon,
      weather,
      risk,
      recentReports
    });

  // } catch (err) {
  //   console.error('Location risk error:', err);
  //   res.status(502).json({
  //     error: 'Unable to calculate flood risk'
  //   });
  // }
} catch (err) {
  console.error('Flood risk calculation error:', err);

  res.status(502).json({
    error: 'Unable to calculate flood risk'
  });
}

};

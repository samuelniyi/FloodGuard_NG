
import { prisma } from '../utils/prisma.js';

import {
  calculateFloodRisk,
  getForecast
} from '../services/weatherService.js';

export const createWatchedLocation = async (req, res) => {
  try {
    const {
      name,
      city,
      state,
      latitude,
      longitude,
      nickname,
      alertThreshold
    } = req.body;

    const location = await prisma.location.create({
      data: {
        name,
        city: city || 'Lagos',
        state: state || 'Lagos',
        latitude: Number(latitude),
        longitude: Number(longitude)
      }
    });

    const watched = await prisma.watchedLocation.create({
      data: {
        userId: req.user.userId,
        locationId: location.id,
        nickname,
        alertThreshold: alertThreshold || 'Medium'
      },
      include: { location: true }
    });

    res.status(201).json({ watched });

  } catch (err) {
    console.error('Create watched location error:', err);
    res.status(500).json({
      error: 'Failed to add watched location'
    });
  }
};

export const getWatchedLocations = async (req, res) => {
  try {
    const watched = await prisma.watchedLocation.findMany({
      where: { userId: req.user.userId },
      include: { location: true }
    });

    res.json({ watched });

  } catch (err) {
    console.error('Get watched locations error:', err);
    res.status(500).json({
      error: 'Failed to retrieve watched locations'
    });
  }
};

export const evaluateWatchedLocations = async (req, res) => {
  try {
    const watched = await prisma.watchedLocation.findMany({
      where: { userId: req.user.userId },
      include: { location: true }
    });

    const alerts = [];

    for (const item of watched) {
      const weather = await getForecast(
        item.location.latitude,
        item.location.longitude
      );

      const { riskLevel } = calculateFloodRisk(weather, []);

      if (
        riskLevel !== 'Low' &&
        riskLevel !== item.lastNotifiedRisk
      ) {
        const note = await prisma.notification.create({
          data: {
            userId: req.user.userId,
            locationName: item.nickname || item.location.name,
            newRisk: riskLevel,
            message: `Flood risk is now ${riskLevel} in ${item.location.name} (${weather.currentRainMm} mm/h rain).`
          }
        });

        await prisma.watchedLocation.update({
          where: { id: item.id },
          data: { lastNotifiedRisk: riskLevel }
        });

        alerts.push(note);
      }
    }

    res.json({
      checked: watched.length,
      alerts
    });

  } catch (err) {
    console.error('Evaluate watched locations error:', err);
    res.status(500).json({
      error: 'Failed to evaluate watched locations'
    });
  }
};

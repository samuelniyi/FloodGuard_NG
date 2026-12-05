import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { calculateFloodRisk, getForecast } from '../services/weatherService.js';

const router = Router();

router.post('/', requireAuth, async (req, res) => {
  const { name, city, state, latitude, longitude, nickname, alertThreshold } = req.body;
  const location = await prisma.location.create({
    data: { name, city: city || 'Lagos', state: state || 'Lagos', latitude: Number(latitude), longitude: Number(longitude) },
  });
  const watched = await prisma.watchedLocation.create({
    data: { userId: req.user.userId, locationId: location.id, nickname, alertThreshold: alertThreshold || 'Medium' },
    include: { location: true },
  });
  res.status(201).json({ watched });
});

router.get('/', requireAuth, async (req, res) => {
  const watched = await prisma.watchedLocation.findMany({
    where: { userId: req.user.userId },
    include: { location: true },
  });
  res.json({ watched });
});

router.post('/evaluate', requireAuth, async (req, res) => {
  const watched = await prisma.watchedLocation.findMany({
    where: { userId: req.user.userId },
    include: { location: true },
  });

  const alerts = [];
  for (const item of watched) {
    const weather = await getForecast(item.location.latitude, item.location.longitude);
    const { riskLevel } = calculateFloodRisk(weather, []);
    if (riskLevel !== 'Low' && riskLevel !== item.lastNotifiedRisk) {
      const note = await prisma.notification.create({
        data: {
          userId: req.user.userId,
          locationName: item.nickname || item.location.name,
          newRisk: riskLevel,
          message: `Flood risk is now ${riskLevel} in ${item.location.name} (${weather.currentRainMm} mm/h rain).`,
        },
      });
      await prisma.watchedLocation.update({
        where: { id: item.id },
        data: { lastNotifiedRisk: riskLevel },
      });
      alerts.push(note);
    }
  }
  res.json({ checked: watched.length, alerts });
});

export default router;
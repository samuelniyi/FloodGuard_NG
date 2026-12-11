import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, async (req, res) => {
  try {
    const { locationName, city, latitude, longitude, reportType, severity, waterDepthCm, description } = req.body;
    if (!locationName || !description || !['Low', 'Medium', 'High'].includes(severity)) {
      return res.status(400).json({ error: 'Invalid report payload' });
    }

    const report = await prisma.floodReport.create({
      data: {
        userId: req.user.userId,
        locationName,
        city: city || 'Lagos',
        latitude: Number(latitude),
        longitude: Number(longitude),
        reportType: reportType || 'flooding',
        severity,
        waterDepthCm: waterDepthCm ? Number(waterDepthCm) : null,
        description,
      },
    });

    res.status(201).json({ report });
  } catch {
    res.status(500).json({ error: 'Failed to submit report' });
  }
});

// router.get('/', async (req, res) => {
//   const { city, severity, status } = req.query;
//   const reports = await prisma.floodReport.findMany({
//     where: {
//       ...(city ? { city: String(city) } : {}),
//       ...(severity ? { severity: String(severity) } : {}),
//       ...(status ? { status: String(status) } : {}),
//     },
//     orderBy: { createdAt: 'desc' },
//     take: 50,
//   });
//   res.json({ reports });
// });

// GET /api/reports
// Retrieve recent flood reports with optional filters:
// city, locationName, severity and status.

router.get('/', async (req, res) => {
  try {
    const { city, locationName, severity, status } = req.query;

    const reports = await prisma.floodReport.findMany({
      where: {
        ...(city
          ? {
              city: {
                contains: String(city).trim(),
                mode: 'insensitive',
              },
            }
          : {}),

        ...(locationName
          ? {
              locationName: {
                contains: String(locationName).trim(),
                mode: 'insensitive',
              },
            }
          : {}),

        ...(severity
          ? { severity: String(severity) }
          : {}),

        ...(status
          ? { status: String(status) }
          : {}),
      },

      orderBy: {
        createdAt: 'desc',
      },

      take: 50,
    });

    res.json({
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error('Failed to retrieve flood reports:', error);

    res.status(500).json({
      error: 'Failed to retrieve flood reports',
    });
  }
});



router.patch('/:id/moderate', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { status, moderatorNote } = req.body;
  if (!['verified', 'resolved', 'dismissed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const report = await prisma.floodReport.update({
    where: { id },
    data: { status, moderatorNote: moderatorNote || null },
  });
  res.json({ report });
});

export default router;
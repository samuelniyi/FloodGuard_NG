
import { prisma } from '../utils/prisma.js';

export const createReport = async (req, res) => {
  try {
    const {
      locationName,
      city,
      latitude,
      longitude,
      reportType,
      severity,
      waterDepthCm,
      description
    } = req.body;

    if (
      !locationName ||
      !description ||
      !['Low', 'Medium', 'High'].includes(severity)
    ) {
      return res.status(400).json({
        error: 'Invalid report payload'
      });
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
        waterDepthCm: waterDepthCm
          ? Number(waterDepthCm)
          : null,
        description
      }
    });

    res.status(201).json({ report });

  } catch (err) {
    console.error('Create report error:', err);
    res.status(500).json({
      error: 'Failed to submit report'
    });
  }
};

export const getReports = async (req, res) => {
  try {
    const { city, severity, status } = req.query;

    const reports = await prisma.floodReport.findMany({
      where: {
        ...(city ? { city: String(city) } : {}),
        ...(severity ? { severity: String(severity) } : {}),
        ...(status ? { status: String(status) } : {})
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    res.json({ reports });

  } catch (err) {
    console.error('Get reports error:', err);
    res.status(500).json({
      error: 'Failed to retrieve reports'
    });
  }
};

export const moderateReport = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, moderatorNote } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: 'Invalid report ID'
      });
    }

    if (!['verified', 'resolved', 'dismissed'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid status'
      });
    }

    const report = await prisma.floodReport.update({
      where: { id },
      data: {
        status,
        moderatorNote: moderatorNote || null
      }
    });

    res.json({ report });

  } catch (err) {
    console.error('Moderate report error:', err);

    if (err.code === 'P2025') {
      return res.status(404).json({
        error: 'Report not found'
      });
    }

    res.status(500).json({
      error: 'Failed to moderate report'
    });
  }
};

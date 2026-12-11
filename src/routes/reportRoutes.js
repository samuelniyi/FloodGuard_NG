
import { Router } from 'express';

import {
  createReport,
  getReports,
  moderateReport
} from '../controllers/reportController.js';

import {
  requireAdmin,
  requireAuth
} from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, createReport);

router.get('/', getReports);

router.patch(
  '/:id/moderate',
  requireAuth,
  requireAdmin,
  moderateReport
);

export default router;

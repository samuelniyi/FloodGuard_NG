
import { Router } from 'express';

import {
  createWatchedLocation,
  getWatchedLocations,
  evaluateWatchedLocations
} from '../controllers/watchController.js';

import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, createWatchedLocation);

router.get('/', requireAuth, getWatchedLocations);

router.post(
  '/evaluate',
  requireAuth,
  evaluateWatchedLocations
);

export default router;

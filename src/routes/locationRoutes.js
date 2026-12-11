
import { Router } from 'express';

import {
  searchLocations,
  getLocationRisk
} from '../controllers/locationController.js';

const router = Router();

router.get('/search', searchLocations);
router.get('/risk', getLocationRisk);

export default router;

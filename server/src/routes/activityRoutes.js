// Routes for /api/activity (mounted in app.js).
// Read-only: the server writes the log itself (services/activityService.js).

import { Router } from 'express';
import { getActivity } from '../controllers/activityController.js';

const router = Router();

router.get('/', getActivity);

export default router;

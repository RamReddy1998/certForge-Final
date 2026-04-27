import { Router } from 'express';
import { JourneyController } from '../controllers/journey.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.use(authenticate);

// We need to use slightly different parameter typings depending on the framework version,
// but the controller handles Request/Response correctly.
router.get('/', (req, res, next) => { JourneyController.getState(req as any, res, next); });
router.post('/', (req, res, next) => { JourneyController.syncState(req as any, res, next); });

export default router;

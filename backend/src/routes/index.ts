import { Router } from 'express';
import authRoutes from './auth.routes';
import certificationRoutes from './certification.routes';
import practiceRoutes from './practice.routes';
import mocktestRoutes from './mocktest.routes';
import readinessRoutes from './readiness.routes';
import adminRoutes from './admin.routes';
import journeyRoutes from './journey.routes';
import studyEngineRoutes from './studyEngine.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/certifications', certificationRoutes);
router.use('/practice', practiceRoutes);
router.use('/mock-tests', mocktestRoutes);
router.use('/readiness', readinessRoutes);
router.use('/admin', adminRoutes);
router.use('/journey', journeyRoutes);
router.use('/study-engine', studyEngineRoutes);

export default router;

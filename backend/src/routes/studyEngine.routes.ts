import { Router } from 'express';
import { StudyEngineController } from '../controllers/studyEngine.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// Existing endpoints
router.get('/case-study/:certificationId', authenticate, StudyEngineController.generateCaseStudy);
router.post('/service-details/:certificationId', authenticate, StudyEngineController.generateServiceDetails);
router.post('/service-compare/:certificationId', authenticate, StudyEngineController.generateServiceComparison);
router.get('/quick-ref/:certificationId', authenticate, StudyEngineController.generateQuickReference);

// New Cloud Study Engine endpoints
router.post('/topic-explanation/:certificationId', authenticate, StudyEngineController.generateTopicExplanation);
router.get('/domain-tree/:certificationId', authenticate, StudyEngineController.getDomainTree);
router.get('/providers', authenticate, StudyEngineController.getProviders);

// Lab History
router.post('/case-study/:certificationId/attempt', authenticate, StudyEngineController.saveLabAttempt);
router.get('/case-study/:certificationId/history', authenticate, StudyEngineController.getLabHistory);

export default router;

import { Response, NextFunction } from 'express';
import { StudyEngineService } from '../services/studyEngine.service';
import { AuthenticatedRequest } from '../types';
import { sendSuccess } from '../utils/response';

const studyEngineService = new StudyEngineService();

export class StudyEngineController {
  // ── Existing endpoints ────────────────────────────────────────────────────

  static async generateCaseStudy(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const certificationId = req.params.certificationId as string;
      const { topic, domainId, complexity, serviceName, scenarioCount, forceNew } = req.query as any;
      
      const caseStudy = await studyEngineService.generateCaseStudy(
        certificationId, 
        topic,
        domainId,
        complexity,
        serviceName,
        scenarioCount ? parseInt(scenarioCount as string) : undefined,
        forceNew === 'true'
      );
      sendSuccess(res, caseStudy, 'AI Case Study generated');
    } catch (error) {
      next(error);
    }
  }

  static async generateServiceDetails(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const certificationId = req.params.certificationId as string;
      const { serviceName } = req.body;
      const details = await studyEngineService.generateServiceDetails(certificationId, serviceName);
      sendSuccess(res, details, 'AI Service Details generated');
    } catch (error) {
      next(error);
    }
  }

  static async generateServiceComparison(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const certificationId = req.params.certificationId as string;
      const { category, aws, azure, gcp } = req.body;
      const details = await studyEngineService.generateServiceComparison(certificationId, category, aws, azure, gcp);
      sendSuccess(res, details, 'AI Service Comparison generated');
    } catch (error) {
      next(error);
    }
  }

  static async generateQuickReference(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const certificationId = req.params.certificationId as string;
      const cards = await studyEngineService.generateQuickReference(certificationId);
      sendSuccess(res, cards, 'AI Quick Reference generated');
    } catch (error) {
      next(error);
    }
  }

  // ── New Cloud Study Engine endpoints ─────────────────────────────────────

  static async generateTopicExplanation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const certificationId = req.params.certificationId as string;
      const { topicName, domainName, subtopics } = req.body;
      const explanation = await studyEngineService.generateTopicExplanation(
        certificationId,
        domainName,
        topicName,
        subtopics
      );
      sendSuccess(res, explanation, 'AI Topic Explanation generated');
    } catch (error) {
      next(error);
    }
  }

  static async getDomainTree(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const certificationId = req.params.certificationId as string;
      const tree = await studyEngineService.getDomainTree(certificationId);
      sendSuccess(res, tree, 'Domain Tree fetched');
    } catch (error) {
      next(error);
    }
  }

  static async getProviders(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const providers = studyEngineService.getProviderCatalog();
      sendSuccess(res, providers, 'Provider catalog fetched');
    } catch (error) {
      next(error);
    }
  }

  static async saveLabAttempt(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) throw new Error('Unauthorized');
      const certificationId = req.params.certificationId as string;
      const attempt = await studyEngineService.saveLabAttempt(userId, certificationId, req.body);
      sendSuccess(res, attempt, 'Lab attempt saved');
    } catch (error) {
      next(error);
    }
  }

  static async getLabHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) throw new Error('Unauthorized');
      const certificationId = req.params.certificationId as string;
      const history = await studyEngineService.getLabHistory(userId, certificationId);
      sendSuccess(res, history, 'Lab history fetched');
    } catch (error) {
      next(error);
    }
  }
}

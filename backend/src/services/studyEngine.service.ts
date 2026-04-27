import { getAiProvider } from './ai/ai.factory';
import { CertificationRepository } from '../repositories/certification.repository';
import { AiCacheRepository } from '../repositories/aiCache.repository';
import { CaseStudyRepository } from '../repositories/caseStudy.repository';
import { NotFoundError } from '../utils/errors';
import logger from '../config/logger';

// ── Static cloud provider catalog (no DB needed) ──────────────────────────────
const PROVIDER_CATALOG = [
  {
    id: 'AWS',
    name: 'Amazon Web Services',
    icon: '☁️',
    color: '#ff9900',
    certifications: [
      { id: 'aws-clf', shortName: 'CLF-C02', name: 'AWS Certified Cloud Practitioner', level: 'Beginner' },
      { id: 'aws-saa', shortName: 'SAA-C03', name: 'AWS Certified Solutions Architect – Associate', level: 'Intermediate' },
      { id: 'aws-sap', shortName: 'SAP-C02', name: 'AWS Certified Solutions Architect – Professional', level: 'Advanced' },
    ],
  },
  {
    id: 'Azure',
    name: 'Microsoft Azure',
    icon: '🔷',
    color: '#0078d4',
    certifications: [
      { id: 'az-900', shortName: 'AZ-900', name: 'Microsoft Azure Fundamentals', level: 'Beginner' },
      { id: 'az-104', shortName: 'AZ-104', name: 'Microsoft Azure Administrator', level: 'Intermediate' },
      { id: 'az-305', shortName: 'AZ-305', name: 'Microsoft Azure Solutions Architect Expert', level: 'Advanced' },
    ],
  },
  {
    id: 'GCP',
    name: 'Google Cloud Platform',
    icon: '🌐',
    color: '#4285f4',
    certifications: [
      { id: 'gcp-cdl', shortName: 'CDL', name: 'Google Cloud Digital Leader', level: 'Beginner' },
      { id: 'gcp-ace', shortName: 'ACE', name: 'Google Cloud Associate Cloud Engineer', level: 'Intermediate' },
      { id: 'gcp-pca', shortName: 'PCA', name: 'Google Cloud Professional Cloud Architect', level: 'Advanced' },
    ],
  },
];

export class StudyEngineService {
  private certificationRepo: CertificationRepository;
  private aiCacheRepo: AiCacheRepository;
  private caseStudyRepo: CaseStudyRepository;

  constructor() {
    this.certificationRepo = new CertificationRepository();
    this.aiCacheRepo = new AiCacheRepository();
    this.caseStudyRepo = new CaseStudyRepository();
  }

  // ── History & Persistence Methods ───────────────────────────────────────────

  async saveLabAttempt(userId: string, certificationId: string, data: {
    title: string;
    domainId?: string;
    complexity: string;
    score: number;
    totalScenarios: number;
    params: any;
  }) {
    return this.caseStudyRepo.saveAttempt({
      userId,
      certificationId,
      caseStudyTitle: data.title,
      domainId: data.domainId,
      complexity: data.complexity,
      score: data.score,
      totalScenarios: data.totalScenarios,
      params: data.params,
    });
  }

  async getLabHistory(userId: string, certificationId: string) {
    return this.caseStudyRepo.getUserHistory(userId, certificationId);
  }

  // ── Existing methods ────────────────────────────────────────────────────────

  async generateCaseStudy(certificationId: string, topic?: string, domainId?: string, complexity?: string, serviceName?: string, scenarioCount?: number, forceNew: boolean = false) {
    const cert = await this.resolveCert(certificationId);

    const provider = this.getProviderFromCert(cert.name);
    const level = this.getLevelFromCert(cert.name);

    // Create unique cache key from params
    const cacheKey = `${certificationId}_${domainId || 'any'}_${complexity || 'std'}_${scenarioCount || 3}_${serviceName || 'none'}`;
    const promptType = 'AI_CASE_STUDY_LAB';

    if (!forceNew) {
      const cached = await this.aiCacheRepo.findByReferenceAndType(cacheKey, promptType);
      if (cached && cached.response) {
        logger.info('Returning cached AI case study', { cacheKey });
        return cached.response;
      }
    }

    try {
      const aiProvider = getAiProvider();
      const result = await aiProvider.generateCaseStudy({ 
        provider, 
        certificationName: cert.name, 
        level, 
        topic,
        domainId,
        complexity,
        serviceName,
        scenarioCount
      });

      // Save to cache
      await this.aiCacheRepo.save(cacheKey, promptType, result);
      return result;
    } catch (error) {
      logger.error('Failed to generate AI case study', { certificationId, error });
      throw error;
    }
  }

  async generateServiceDetails(certificationId: string, serviceName: string) {
    const cert = await this.resolveCert(certificationId);
    const provider = this.getProviderFromCert(cert.name);

    const cacheKey = `${certificationId}_${serviceName}`;
    const promptType = 'AI_SERVICE_DETAILS';
    const cached = await this.aiCacheRepo.findByReferenceAndType(cacheKey, promptType);
    if (cached && cached.response) return cached.response;

    try {
      const aiProvider = getAiProvider();
      const result = await aiProvider.generateArchitectureDetails({ provider, serviceName, certificationName: cert.name });
      await this.aiCacheRepo.save(cacheKey, promptType, result);
      return result;
    } catch (error) {
      logger.error('Failed to generate AI service details', { certificationId, serviceName, error });
      throw error;
    }
  }

  async generateServiceComparison(certificationId: string, category: string, aws: string, azure: string, gcp: string) {
    const cert = await this.resolveCert(certificationId);
    const targetProvider = this.getProviderFromCert(cert.name);

    const cacheKey = `${certificationId}_compare_${category}`;
    const promptType = 'AI_SERVICE_COMPARISON';
    const cached = await this.aiCacheRepo.findByReferenceAndType(cacheKey, promptType);
    if (cached && cached.response) return cached.response;

    try {
      const aiProvider = getAiProvider();
      const result = await aiProvider.generateServiceComparison({
        category,
        aws,
        azure,
        gcp,
        targetProvider,
        certificationName: cert.name
      });
      await this.aiCacheRepo.save(cacheKey, promptType, result);
      return result;
    } catch (error) {
      logger.error('Failed to generate AI service comparison', { certificationId, category, error });
      throw error;
    }
  }

  async generateQuickReference(certificationId: string) {
    const cert = await this.resolveCert(certificationId);
    const provider = this.getProviderFromCert(cert.name);
    const level = this.getLevelFromCert(cert.name);

    const cacheKey = `${certificationId}`;
    const promptType = 'AI_QUICK_REFERENCE';
    const cached = await this.aiCacheRepo.findByReferenceAndType(cacheKey, promptType);
    if (cached && cached.response) return cached.response;

    try {
      const aiProvider = getAiProvider();
      const result = await aiProvider.generateQuickReference({ provider, certificationName: cert.name, level });
      await this.aiCacheRepo.save(cacheKey, promptType, result);
      return result;
    } catch (error) {
      logger.error('Failed to generate AI quick reference', { certificationId, error });
      throw error;
    }
  }

  // ── New Cloud Study Engine methods ─────────────────────────────────────────

  async generateTopicExplanation(
    certificationId: string,
    domainName: string,
    topicName: string,
    subtopics: string[]
  ) {
    const cert = await this.resolveCert(certificationId);
    const provider = this.getProviderFromCert(cert.name);
    const serviceName = `${domainName} > ${topicName} (Subtopics: ${subtopics.join(', ')})`;

    const cacheKey = `${certificationId}_${domainName}_${topicName}`;
    const promptType = 'AI_TOPIC_EXPLANATION';
    const cached = await this.aiCacheRepo.findByReferenceAndType(cacheKey, promptType);
    if (cached && cached.response) return cached.response;

    try {
      const aiProvider = getAiProvider();
      const result = await aiProvider.generateArchitectureDetails({
        provider,
        serviceName,
        certificationName: cert.name,
      });
      
      const payload = {
        explanation: result.desc,
        tips: result.tips,
        useCases: result.useCases,
        keyPoints: result.features,
      };
      
      await this.aiCacheRepo.save(cacheKey, promptType, payload);
      return payload;
    } catch (error) {
      logger.error('Failed to generate topic explanation', { certificationId, topicName, error });
      // Return graceful fallback
      return {
        explanation: `${topicName} is a key domain topic for ${cert.name}. Focus on understanding ${subtopics.slice(0, 3).join(', ')} and their relationships.`,
        tips: [`Study ${subtopics.join(', ')} in depth`, 'Review official documentation', 'Practice with hands-on labs'],
        useCases: subtopics.slice(0, 3),
        keyPoints: subtopics,
      };
    }
  }

  async getDomainTree(certificationId: string) {
    // 1. Check static trees first (optimized for predefined certifications)
    const staticTree = this.getStaticDomainTree(certificationId);
    if (staticTree.domains && staticTree.domains.length > 0) {
      return staticTree;
    }

    // 2. Resolve certification info (DB or static)
    const cert = await this.resolveCert(certificationId);
    const provider = this.getProviderFromCert(cert.name);
    const level = this.getLevelFromCert(cert.name);

    // 3. Check AI Cache for previously generated syllabus
    const cacheKey = `syllabus_${certificationId}`;
    const promptType = 'AI_CERT_SYLLABUS';
    const cached = await this.aiCacheRepo.findByReferenceAndType(cacheKey, promptType);
    if (cached && cached.response) {
      logger.info('Returning cached AI syllabus', { certificationId });
      return cached.response;
    }

    // 4. Generate dynamic syllabus using AI
    try {
      logger.info('Generating dynamic AI syllabus', { certificationId, certName: cert.name });
      const aiProvider = getAiProvider();
      const result = await aiProvider.generateSyllabus({
        provider,
        certificationName: cert.name,
        level
      });

      // Map dynamic domain structure to the internal format if needed
      // (The AI prompt already asks for the correct structure)
      
      await this.aiCacheRepo.save(cacheKey, promptType, result);
      return result;
    } catch (error) {
      logger.error('Failed to generate dynamic AI syllabus', { certificationId, error });
      // Fallback to empty structure
      return { certId: certificationId, domains: [] };
    }
  }

  getProviderCatalog() {
    return PROVIDER_CATALOG;
  }

  // ── Private helpers ─────────────────────────────────────────────────────────

  /**
   * Try to resolve cert from DB first, fall back to static catalog
   */
  private async resolveCert(certificationId: string): Promise<{ name: string; id: string }> {
    // First try DB (for admin-created certifications)
    try {
      const dbCert = await this.certificationRepo.findById(certificationId);
      if (dbCert) return dbCert;
    } catch {
      // ignore db error, fall through to static
    }

    // Fall back to static provider catalog
    for (const prov of PROVIDER_CATALOG) {
      const found = prov.certifications.find(c => c.id === certificationId);
      if (found) return { id: found.id, name: found.name };
    }

    // If still not found, use certificationId itself as a hint
    return { id: certificationId, name: certificationId };
  }

  private getStaticDomainTree(certId: string) {
    const trees: Record<string, any> = {
      'aws-sap': {
        certId, name: 'AWS SAP-C02', provider: 'AWS',
        domains: [
          { name: 'Design for Organizational Complexity', percentage: 26, topics: ['Multi-Account Architecture', 'Cross-Account Access', 'Governance & Compliance', 'Hybrid Networking'] },
          { name: 'Design for New Solutions', percentage: 29, topics: ['Compute Architecture', 'Database Design', 'Event-Driven Architecture', 'Microservices'] },
          { name: 'Continuous Improvement', percentage: 25, topics: ['Monitoring & Observability', 'Cost Optimization', 'Security Posture', 'CI/CD'] },
          { name: 'Workload Migration & Modernization', percentage: 20, topics: ['Migration Planning', 'Server Migration', 'Database Migration', 'Modernization'] },
        ],
      },
    };
    return trees[certId] || { certId, domains: [] };
  }

  private getProviderFromCert(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('aws')) return 'AWS';
    if (n.includes('azure') || n.includes('microsoft')) return 'Azure';
    if (n.includes('google') || n.includes('gcp')) return 'Google Cloud';
    return 'Cloud';
  }

  private getLevelFromCert(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('professional')) return 'Professional';
    if (n.includes('specialty')) return 'Specialty';
    if (n.includes('associate') || n.includes('administrator') || n.includes('engineer')) return 'Associate';
    if (n.includes('foundation') || n.includes('fundamental') || n.includes('practitioner') || n.includes('digital leader')) return 'Foundational';
    return 'Professional';
  }
}

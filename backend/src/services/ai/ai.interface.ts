import { AiExplanationResponse } from '../../types';

export interface AiProviderConfig {
  apiKey?: string;
  model?: string;
  maxRetries?: number;
  timeoutMs?: number;
}

export interface AiProvider {
  /**
   * Generate an explanation for a question
   */
  generateExplanation(
    questionText: string,
    options: Record<string, string>,
    correctAnswer: string,
    userAnswer?: string
  ): Promise<AiExplanationResponse>;

  /**
   * Generate a hint for a question (without revealing the answer)
   */
  generateHint(
    questionText: string,
    options: Record<string, string>,
    correctAnswer: string
  ): Promise<{ hints: string[]; tips: string[]; solvingStrategy: string }>;

  /**
   * Get provider name
   */
  getProviderName(): string;

  /**
   * Extract MCQ questions from text
   */
  extractQuestions(text: string): Promise<any[]>;

  /**
   * Generate a dynamic, context-aware question
   */
  generateQuestion(params: {
    provider: string;
    certificationName: string;
    level: string;
    domain: string;
    topic: string;
    difficulty: string;
    userHistory?: any;
  }): Promise<{
    questionText: string;
    options: Record<string, string>;
    correctAnswer: string;
    explanation: {
      paragraphs: string[];
      officialPatterns: string;
      commonPitfalls: string;
      realWorldScenario: string;
    };
  }>;

  /**
   * Generate a full mock test
   */
  generateMockTest(params: {
    provider: string;
    certificationName: string;
    level: string;
    questionCount: number;
    userHistory?: any;
    topics?: string[];
    difficulties?: string[];
  }): Promise<any[]>;

  /**
   * Generate a case study for a certification
   */
  generateCaseStudy(params: {
    provider: string;
    certificationName: string;
    level: string;
    topic?: string;
    domainId?: string;
    complexity?: string;
    serviceName?: string;
    scenarioCount?: number;
  }): Promise<{
    id: string;
    name: string;
    emoji: string;
    tagline: string;
    tags: string[];
    domainId: string;
    scenarios: Array<{
      context: string;
      question: string;
      options: Array<{ label: string; correct: boolean; explanation: string }>;
      why: string[];
      tip: string;
    }>;
    architecture: {
      diagram: string;
      summary: string;
      services: string[];
    };
  }>;

  /**
   * Generate deep architecture details for a specific service
   */
  generateArchitectureDetails(params: {
    provider: string;
    serviceName: string;
    certificationName: string;
  }): Promise<{
    label: string;
    desc: string;
    features: string[];
    useCases: string[];
    when: string[];
    not: string[];
    tips: string[];
    quotas: string[];
    scope?: string;
  }>;

  /**
   * Generate quick reference cards for a certification
   */
  generateQuickReference(params: {
    provider: string;
    certificationName: string;
    level: string;
  }): Promise<Array<{
    title: string;
    rows: Array<[string, string]>;
  }>>;

  /**
   * Generate an architectural comparison across cloud providers
   */
  generateServiceComparison(params: {
    category: string;
    aws: string;
    azure: string;
    gcp: string;
    targetProvider: string;
    certificationName: string;
  }): Promise<{
    comparison: string;
    examPerspective: string;
    mentalModel: string;
    commonTrap: string;
  }>;

  /**
   * Generate a dynamic syllabus/domain tree for a certification
   */
  generateSyllabus(params: {
    provider: string;
    certificationName: string;
    level: string;
  }): Promise<{
    certId: string;
    name: string;
    provider: string;
    domains: Array<{
      name: string;
      percentage: number;
      topics: Array<{
        name: string;
        subtopics: string[];
      }>;
    }>;
  }>;
}

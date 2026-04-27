import { AiProvider, AiProviderConfig } from '../ai.interface';
import { AiExplanationResponse } from '../../../types';
import logger from '../../../config/logger';

export class MockGoogleProvider implements AiProvider {
  private config: AiProviderConfig;

  constructor(config: AiProviderConfig = {}) {
    this.config = config;
    logger.info('MockGoogleProvider initialized (local development mode)');
  }

  getProviderName(): string {
    return 'mock-google';
  }

  async generateExplanation(
    questionText: string,
    options: Record<string, string>,
    correctAnswer: string,
    userAnswer?: string
  ): Promise<AiExplanationResponse> {
    logger.debug('MockGoogleProvider: generating explanation', {
      questionPreview: questionText.substring(0, 80),
      correctAnswer,
      userAnswer,
    });

    // Simulate API latency
    await new Promise((resolve) => setTimeout(resolve, 200));

    const correctOption = options[correctAnswer] || 'N/A';
    const wrongExplanations: Record<string, string> = {};

    for (const [key, value] of Object.entries(options)) {
      if (key !== correctAnswer) {
        wrongExplanations[key] = `Option ${key} ("${value.substring(0, 60).trim()}...") is incorrect because it does not fully address the requirements stated in the question. The correct approach involves the methodology described in option ${correctAnswer}.`;
      }
    }

    return {
      stepByStep: `1. Analyze the question requirements carefully.\n2. Evaluate each option against the core requirements.\n3. Option ${correctAnswer} is correct because it directly addresses the question: "${correctOption.substring(0, 100).trim()}"\n4. Verify by eliminating other options that have limitations or incorrect approaches.`,
      conceptual: `This question tests your understanding of the underlying concept. The correct answer (${correctAnswer}) demonstrates the best practice approach. Key concept: Always consider the most efficient, secure, and scalable solution that meets all requirements with the fewest steps.`,
      examOriented: `Exam Tip: When you see questions like this, focus on the keywords in the question. Look for terms like "fewest steps," "recommended practice," "most cost-effective," or "least operational overhead." Option ${correctAnswer} aligns with the exam's emphasis on best practices and practical implementation.`,
      correctAnswerExplanation: `Option ${correctAnswer} ("${correctOption.substring(0, 120).trim()}") is the correct answer because it provides the most appropriate solution that meets all the requirements specified in the question while following recommended best practices.`,
      wrongOptionsExplanation: wrongExplanations,
      examTrap: `Common exam trap: Don't confuse similar-sounding options. Some options may seem partially correct but miss key requirements. Always read ALL options before selecting. In this case, ${userAnswer && userAnswer !== correctAnswer ? `you selected ${userAnswer} which` : 'incorrect options'} may seem valid but ${userAnswer && userAnswer !== correctAnswer ? 'does' : 'do'} not fully meet the stated requirements.`,
      memoryTrick: `Remember: For this type of question, think "${correctAnswer} = Best Practice." Associate the correct answer with the key action verb in the question. Create a mental model linking the scenario to the solution pattern.`,
      sourceLinks: [
        { title: 'Official Documentation', url: 'https://cloud.google.com/docs' },
        { title: 'Best Practices Guide', url: 'https://example.com/best-practices' }
      ]
    };
  }

  async generateHint(
    questionText: string,
    options: Record<string, string>,
    correctAnswer: string
  ): Promise<{ hints: string[]; tips: string[]; solvingStrategy: string }> {
    logger.debug('MockGoogleProvider: generating hint', {
      questionPreview: questionText.substring(0, 80),
    });

    await new Promise((resolve) => setTimeout(resolve, 200));

    return {
      hints: [
        'Think about the core architectural principle being tested here.',
        'Consider which option aligns most closely with scalability and security best practices.',
      ],
      tips: [
        'Keywords like "least operational overhead" often point to managed services.',
      ],
      solvingStrategy: 'First, eliminate any options that are technically impossible or insecure. Then, compare the remaining options based on the specific requirements in the question.',
    };
  }

  async extractQuestions(text: string): Promise<any[]> {
    logger.debug('MockGoogleProvider: extracting questions', {
      textPreview: text.substring(0, 80),
    });

    await new Promise((resolve) => setTimeout(resolve, 200));

    return [
      {
        questionText: "Sample question extracted from text",
        options: { A: "First", B: "Second", C: "Third", D: "Fourth" },
        correctAnswer: "A",
        difficulty: "Medium",
        topic: "General"
      }
    ];
  }

  async generateQuestion(params: {
    provider: string;
    certificationName: string;
    level: string;
    domain: string;
    topic: string;
    difficulty: string;
    userHistory?: any;
  }): Promise<any> {
    logger.debug('MockGoogleProvider: generating dynamic question', { params });

    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      questionText: `A large enterprise is looking to migrate their legacy ${params.topic} workload to ${params.provider} Cloud. They have strict requirements for high availability and low latency. As a ${params.certificationName} certified architect, which solution would you recommend for this ${params.difficulty} scenario?`,
      options: {
        A: `Use ${params.provider} Service X with Multi-AZ deployment.`,
        B: `Use ${params.provider} Service Y which provides global replication.`,
        C: `Manually manage a cluster of VMs for maximum control.`,
        D: `Use a third-party tool that integrates with ${params.provider}.`,
      },
      correctAnswer: 'A',
      explanation: {
        paragraphs: [
          `In this ${params.difficulty} ${params.certificationName} scenario, the primary focus is on high availability within the ${params.provider} ecosystem. Option A is the most efficient choice because it leverages native multi-AZ capabilities.`,
          `Option B might be too expensive if global replication isn't strictly required, while Option C adds significant operational overhead. Option D introduces unnecessary external dependencies.`,
          `According to the ${params.provider} Well-Architected Framework, using managed Multi-AZ services is a recommended pattern for high availability in the ${params.domain} domain.`,
        ],
        officialPatterns: `Refers to ${params.provider} best practices for ${params.topic}.`,
        commonPitfalls: `Choosing Option C thinking manual control is always better for reliability.`,
        realWorldScenario: `A financial institution migrating their core transaction engine to ${params.provider} Multi-AZ for 99.99% uptime.`,
      },
    };
  }

  async generateMockTest(params: {
    provider: string;
    certificationName: string;
    level: string;
    questionCount: number;
    userHistory?: any;
  }): Promise<any[]> {
    logger.debug('MockGoogleProvider: generating full mock test', { params });

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const questions = [];
    for (let i = 0; i < params.questionCount; i++) {
      questions.push({
        questionText: `Mock Exam Question ${i + 1} for ${params.certificationName}`,
        options: {
          A: `Solution A for Topic ${i}`,
          B: `Solution B for Topic ${i}`,
          C: `Solution C for Topic ${i}`,
          D: `Solution D for Topic ${i}`,
        },
        correctAnswer: 'A',
        topic: `Topic ${i}`,
        difficulty: 'Medium',
      });
    }

    return questions;
  }

  async generateCaseStudy(params: any): Promise<any> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      id: `case-${Date.now()}`,
      name: `Project Mock for ${params.certificationName}`,
      emoji: "🏢",
      tagline: "Testing architectural decisions in a simulated environment.",
      tags: ["Migration", "Scalability"],
      domainId: "General",
      scenarios: [
        {
          context: "The company needs to scale their data processing pipeline.",
          question: "Which storage solution would you recommend?",
          options: [
            { label: "Option A", correct: true, explanation: "Best fit for high throughput." },
            { label: "Option B", correct: false, explanation: "Too slow for this use case." },
            { label: "Option C", correct: false, explanation: "Incompatible with current stack." },
            { label: "Option D", correct: false, explanation: "Excessive cost." }
          ],
          why: ["High throughput requirements", "Cost efficiency"],
          tip: "Look for keywords like 'throughput' and 'latency'."
        }
      ],
      architecture: {
        diagram: "Cloud Service A -> Cloud Service B -> Database",
        summary: "A standard highly available architecture.",
        services: ["Compute Engine: For processing", "Cloud Storage: For ingestion"]
      }
    };
  }

  async generateArchitectureDetails(params: any): Promise<any> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      label: params.serviceName,
      desc: "This is a mock description of the service for local testing.",
      features: ["Highly scalable", "Secure by default", "Fully managed"],
      useCases: ["Web applications", "Data processing"],
      when: ["When you need managed infrastructure"],
      not: ["When you need OS-level control"],
      tips: ["Focus on the shared responsibility model"],
      quotas: ["50 instances per region"],
      scope: "Region"
    };
  }

  async generateQuickReference(params: any): Promise<any> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return [
      {
        title: "Service Comparison",
        rows: [
          ["Service A", "Use for Compute"],
          ["Service B", "Use for Storage"]
        ]
      }
    ];
  }

  async generateServiceComparison(params: any): Promise<any> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      comparison: "Technical differences between provider implementations.",
      examPerspective: "How this is specifically tested in the exam.",
      mentalModel: "A simple analogy to remember the concept.",
      commonTrap: "A common mistake to avoid."
    };
  }

  async generateSyllabus(params: {
    provider: string;
    certificationName: string;
    level: string;
  }): Promise<any> {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return {
      certId: "mock-cert-id",
      name: params.certificationName,
      provider: params.provider,
      domains: [
        {
          name: "Infrastructure and Deployment",
          percentage: 40,
          topics: [
            { name: "Compute", subtopics: ["Virtual Machines", "Containers", "Serverless"] },
            { name: "Networking", subtopics: ["VPC", "Load Balancing", "DNS"] }
          ]
        },
        {
          name: "Data and Storage",
          percentage: 30,
          topics: [
            { name: "Databases", subtopics: ["Relational", "NoSQL", "Caching"] },
            { name: "Object Storage", subtopics: ["Blobs", "Buckets", "Lifecycle"] }
          ]
        },
        {
          name: "Security and Operations",
          percentage: 30,
          topics: [
            { name: "Identity", subtopics: ["IAM", "Roles", "Policies"] },
            { name: "Monitoring", subtopics: ["Logs", "Metrics", "Alerts"] }
          ]
        }
      ]
    };
  }
}

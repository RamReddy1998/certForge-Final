import { GoogleGenerativeAI } from '@google/generative-ai';
import { AiProvider, AiProviderConfig } from '../ai.interface';
import { AiExplanationResponse } from '../../../types';
import logger from '../../../config/logger';

export class GoogleProvider implements AiProvider {
  private genAI: GoogleGenerativeAI;
  private model: string;
  private maxRetries: number;
  private timeoutMs: number;

  constructor(config: AiProviderConfig) {
    if (!config.apiKey) {
      throw new Error('Google API key is required for GoogleProvider');
    }

    this.genAI = new GoogleGenerativeAI(config.apiKey);
    this.model = config.model || 'gemini-1.5-pro';
    this.maxRetries = config.maxRetries || 3;
    this.timeoutMs = config.timeoutMs || 30000;

    logger.info('GoogleProvider initialized', { model: this.model });
  }

  getProviderName(): string {
    return 'google';
  }

  async generateExplanation(
    questionText: string,
    options: Record<string, string>,
    correctAnswer: string,
    userAnswer?: string
  ): Promise<AiExplanationResponse> {
    const prompt = this.buildExplanationPrompt(questionText, options, correctAnswer, userAnswer);
    return this.executeAiCall(prompt) as Promise<AiExplanationResponse>;
  }

  async generateHint(
    questionText: string,
    options: Record<string, string>,
    correctAnswer: string
  ): Promise<{ hints: string[]; tips: string[]; solvingStrategy: string }> {
    const prompt = this.buildHintPrompt(questionText, options, correctAnswer);
    return this.executeAiCall(prompt) as Promise<{ hints: string[]; tips: string[]; solvingStrategy: string }>;
  }

  async extractQuestions(text: string): Promise<any[]> {
    const prompt = this.buildExtractionPrompt(text);
    const result = await this.executeAiCall(prompt);
    return Array.isArray(result) ? result : (result.questions || []);
  }

  async generateQuestion(params: {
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
  }> {
    const prompt = this.buildQuestionGenerationPrompt(params);
    return this.executeAiCall(prompt);
  }

  async generateMockTest(params: {
    provider: string;
    certificationName: string;
    level: string;
    questionCount: number;
    userHistory?: any;
    topics?: string[];
    difficulties?: string[];
  }): Promise<any[]> {
    const topicStr = params.topics && params.topics.length > 0 ? ` Focus specifically on these topics: ${params.topics.join(', ')}.` : '';
    const diffStr = params.difficulties && params.difficulties.length > 0 ? ` The target difficulty should be: ${params.difficulties.join(', ')}.` : '';

    const prompt = `You are a ${params.certificationName} certified architect. Generate a full mock test consisting of ${params.questionCount} scenario-based questions for the ${params.provider} ${params.level} exam.${topicStr}${diffStr}
    
The questions should cover a variety of domains and topics within the certification scope.

Respond ONLY with a JSON array of question objects.
Each object must have:
{
  "questionText": "...",
  "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
  "correctAnswer": "A",
  "topic": "...",
  "difficulty": "..."
}

Ensure high quality, technical accuracy, and clear distractors.`;

    const result = await this.executeAiCall(prompt);
    return Array.isArray(result) ? result : (result.questions || []);
  }

  async generateCaseStudy(params: {
    provider: string;
    certificationName: string;
    level: string;
    topic?: string;
    domainId?: string;
    complexity?: string;
    serviceName?: string;
    scenarioCount?: number;
  }): Promise<any> {
    const complexityHint = params.complexity === 'Advanced' 
      ? 'Focus on extreme scale, multi-region disaster recovery, and complex regulatory compliance.' 
      : params.complexity === 'Beginner' 
        ? 'Focus on basic service selection, HA in a single region, and standard best practices.'
        : 'Focus on production-ready, highly available, and cost-optimized multi-AZ architectures.';

    const count = params.scenarioCount || 3;
    const prompt = `You are a certified cloud solutions architect and expert educator.
    
Generate an interactive, high-stakes ARCHITECTURE CASE STUDY for the ${params.certificationName} (${params.provider} ${params.level}).

CHALLENGE SPECIFICATIONS:
- Domain: ${params.domainId || 'General Architecture'}
- Complexity Level: ${params.complexity || 'Intermediate'} (${complexityHint})
- Primary Service Focus: ${params.serviceName || 'Standard architectural patterns'}
- Focus Area: ${params.topic || 'Certification Syllabus'}
- Scenario Count: ${count} 

The case study must include:
1. A realistic enterprise context (Company name, industry, and a burning technical problem).
2. EXACTLY ${count} detailed scenarios testing deep architectural trade-offs relevant to the "${params.complexity || 'Intermediate'}" level. 
3. Each scenario MUST have exactly 4 MCQ-style options with detailed explanations for why each distractor is wrong and why the correct choice is optimal.
4. An ASCII art architectural diagram representing the proposed solution.

Respond ONLY with a valid JSON in the following schema:
{
  "id": "case-${Date.now()}",
  "name": "Project [Name]",
  "emoji": "🏢",
  "tagline": "Brief catch-phrase for the case",
  "tags": ["Tag1", "Tag2"],
  "domainId": "${params.domainId || 'General'}",
  "scenarios": [
    {
      "context": "HTML allowed. Detailed problem description (approx 200 words)...",
      "question": "The ultimate technical question for this scenario?",
      "options": [
        { "label": "Option A text", "correct": false, "explanation": "Specifically explain why THIS distractor fails for this scenario." },
        { "label": "Option B text", "correct": true, "explanation": "Detailed explanation of why this is the best fit." },
        { "label": "Option C text", "correct": false, "explanation": "Specifically explain why THIS distractor fails." },
        { "label": "Option D text", "correct": false, "explanation": "Specifically explain why THIS distractor fails." }
      ],
      "why": ["Key architectural decision 1", "Key architectural decision 2"],
      "tip": "Exam-specific keyword indicator for this scenario"
    }
  ],
  "architecture": {
    "diagram": "Detailed ASCII art architecture diagram",
    "summary": "Deep summary of the final solution logic",
    "services": ["Service A: Usage details", "Service B: Usage details"]
  }
}`;
    return this.executeAiCall(prompt);
  }

  async generateArchitectureDetails(params: {
    provider: string;
    serviceName: string;
    certificationName: string;
  }): Promise<any> {
    const prompt = `You are an expert ${params.provider} Cloud architect.
Providing deep, exam-ready details for the service: "${params.serviceName}"
Target Certification: ${params.certificationName}

Analyze the service beyond its basics. Focus on what is tested in the EXAM.

Respond ONLY with JSON:
{
  "label": "${params.serviceName}",
  "desc": "High-level overview focusing on its primary purpose in architecture.",
  "features": ["Key technical feature 1", "Key technical feature 2", "..."],
  "useCases": ["Strategic use case 1", "Strategic use case 2"],
  "when": ["Specific scenario to use this service", "..."],
  "not": ["When NOT to use this service (e.g., use Service X instead)", "..."],
  "tips": ["Critical exam fact 1 (in bullet point)", "Critical exam fact 2 (in bullet point)"],
  "quotas": ["Hard limit 1 (in bullet point)", "Soft limit 2 (in bullet point)"],
  "scope": "Edge / Global / Tier / Region / AZ (select one)"
}`;
    return this.executeAiCall(prompt);
  }

  async generateQuickReference(params: {
    provider: string;
    certificationName: string;
    level: string;
  }): Promise<any> {
    const prompt = `You are a professional certification tutor.
Generate 6-8 "Battle Cards" for the ${params.certificationName} (${params.provider} ${params.level}).

Each card should be a high-density summary of a critical topic area (e.g., 'Storage Comparison', 'Identity & Access', 'High Availability Requirements').

Respond ONLY with a JSON array:
[
  {
    "title": "Topic Title",
    "rows": [
      ["Key/Metric Name", "Value/Explanation/Limit"],
      ["Key/Metric Name", "Value/Explanation/Limit"]
    ]
  }
]`;
    return this.executeAiCall(prompt);
  }

  async generateServiceComparison(params: {
    category: string;
    aws: string;
    azure: string;
    gcp: string;
    targetProvider: string;
    certificationName: string;
  }): Promise<any> {
    const prompt = `You are a cloud architecture expert and certification tutor for ${params.certificationName}.
    
Your task is to provide a deep architectural comparison of ${params.category} services across AWS, Azure, and GCP, specifically tailored for someone taking the ${params.certificationName} exam for the ${params.targetProvider} platform.

SERVICES TO COMPARE:
- AWS: ${params.aws}
- Azure: ${params.azure}
- GCP: ${params.gcp}

In your response, you must:
1. Briefly compare the key technical differences between these implementations.
2. Explain specifically how ${params.targetProvider}'s version is tested in the ${params.certificationName} exam.
3. Provide a "Mental Model" or an analogy to help the student remember the nuances of the ${params.targetProvider} service compared to the others.
4. Call out one "Common Exam Trap" where students mistake the behavior of ${params.targetProvider}'s service for another provider.

Respond ONLY with a JSON object in this format:
{
  "comparison": "Detailed technical comparison as a list of bullet points...",
  "examPerspective": "Specific list of bullet points on how this is tested...",
  "mentalModel": "A memorable list of bullet points or analogy...",
  "commonTrap": "A list of bullet points calling out specific traps..."
}`;
    return this.executeAiCall(prompt);
  }

  async generateSyllabus(params: {
    provider: string;
    certificationName: string;
    level: string;
  }): Promise<any> {
    const prompt = `You are a curriculum designer for cloud certifications.
Generate a comprehensive syllabus/domain tree for the following certification:
Certification: ${params.certificationName}
Provider: ${params.provider}
Level: ${params.level}

The syllabus should be structured as a set of domains, where each domain has a weight (percentage) and a list of topics. Each topic should have a list of specific subtopics or cloud services.

Respond ONLY with a JSON object:
{
  "certId": "dynamic-cert-id",
  "name": "${params.certificationName}",
  "provider": "${params.provider}",
  "domains": [
    {
      "name": "Domain Name (e.g. Identity and Access Management)",
      "percentage": 20,
      "topics": [
        {
          "name": "Topic Name (e.g. User Authentication)",
          "subtopics": ["Subtopic 1", "Subtopic 2", "Service A", "Service B"]
        }
      ]
    }
  ]
}

Ensure the domains and weights are realistic based on official exam guides for this certification. Provide at least 4-6 domains and 3-5 topics per domain.`;
    return this.executeAiCall(prompt);
  }

  private buildQuestionGenerationPrompt(params: {
    provider: string;
    certificationName: string;
    level: string;
    domain: string;
    topic: string;
    difficulty: string;
    userHistory?: any;
  }): string {
    return `You are a ${params.certificationName} certified solutions architect and expert educator for ${params.provider} Cloud.
    
Generate a ${params.difficulty} scenario-based question for the domain '${params.domain}' focusing on '${params.topic}' at the ${params.level} level.

The question must test practical decision-making and architectural reasoning, not just surface-level memorization.

USER CONTEXT:
- Provider: ${params.provider}
- Certification: ${params.certificationName}
- Level: ${params.level}
- Domain: ${params.domain}
- Topic: ${params.topic}
- Difficulty: ${params.difficulty}
${params.userHistory ? `- Previous performance context: ${JSON.stringify(params.userHistory)}` : ''}

Respond ONLY with valid JSON in the following format:
{
  "questionText": "Detailed scenario describing a business problem and technical constraints...",
  "options": {
    "A": "Incorrect option...",
    "B": "Incorrect option...",
    "C": "Correct option...",
    "D": "Incorrect option..."
  },
  "correctAnswer": "C",
  "explanation": {
    "paragraphs": [
      "First paragraph explaining the core architectural concept and why the correct answer solves the scenario.",
      "Second paragraph deep-diving into why other options are suboptimal or address different use cases.",
      "Third paragraph referencing specific ${params.provider} documentation patterns and design principles (e.g., Well-Architected Framework)."
    ],
    "officialPatterns": "Reference specific ${params.provider} service limits, best practices, and official documentation terminology.",
    "commonPitfalls": "Explain common misconceptions associated with this topic that would lead to choosing the wrong answers.",
    "realWorldScenario": "Provide a brief example of a real-world enterprise architecture where this specific concept is applied."
  }
}

CRITICAL RULES:
1. Scenario-based: The question must be a situation, not a 'what is X?' style question.
2. Composable: Use all context provided.
3. Accurate: Content must be technically precise for ${params.provider}.
4. High quality: Explanations must be educational and thorough (3 meaningful paragraphs).`;
  }

  private async executeAiCall(prompt: string): Promise<any> {
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const genModel = this.genAI.getGenerativeModel({ model: this.model });
        const result = await Promise.race([
          genModel.generateContent(prompt),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('AI request timeout')), this.timeoutMs)
          ),
        ]);
        const response = (result as any).response;
        const text = response.text();
        let jsonStr = text;
        const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonMatch) jsonStr = jsonMatch[1];
        return JSON.parse(jsonStr);
      } catch (error) {
        logger.error(`GoogleProvider attempt ${attempt} failed`, {
          error: error instanceof Error ? error.message : 'Unknown error',
        });
        if (attempt === this.maxRetries) throw error;
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  private buildExplanationPrompt(
    questionText: string,
    options: Record<string, string>,
    correctAnswer: string,
    userAnswer?: string
  ): string {
    const optionsText = Object.entries(options)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');

    return `You are an expert exam preparation tutor. Analyze this question and provide a detailed explanation.
    
QUESTION:
${questionText}

OPTIONS:
${optionsText}

CORRECT ANSWER: ${correctAnswer}
${userAnswer ? `USER'S ANSWER: ${userAnswer}` : ''}

IMPORTANT: Your explanations must be DYNAMIC and SPECIFIC. 
For "wrongOptionsExplanation", do not use generic phrases. Explain exactly why that specific option is incorrect OR how it's designed to distract the student in this specific context.

Respond ONLY with valid JSON. No markdown.
{
  "stepByStep": "A clearly numbered, logically sequenced list of analytical steps (e.g., '1. [Action]\n2. [Observation]\n3. [Selection]')",
  "conceptual": "The core concept or theory behind the question",
  "examOriented": "Exam tips, common variations, and keyword indicators",
  "correctAnswerExplanation": "Comprehensive reason why ${correctAnswer} is the absolute best choice among all options",
  "wrongOptionsExplanation": {
    "A": "Specific reason why this distractor is wrong",
    "B": "Specific reason why this distractor is wrong",
    "C": "Specific reason why this distractor is wrong",
    "D": "Specific reason why this distractor is wrong"
  },
  "examTrap": "The specific trap or common misconception in this question",
  "memoryTrick": "A mnemonic or shortcut to remember this specific fact/concept",
  "sourceLinks": [
    { "title": "Specific Topic Documentation (e.g. Google Cloud Spanner Overview)", "url": "https://cloud.google.com/spanner/docs/overview" }
  ]
}
CRITICAL LINK RULES:
1. DO NOT provide generic homepages (e.g., just google.com).
2. DO NOT provide broken, guessed, or 404 URLs. Only provide URLs that are known to exist.
3. For Google Cloud certification questions, you MUST prioritize links from 'cloud.google.com' or 'support.google.com'.
4. Provide 2-3 specific deep-links that validate the logic flow and the correct answer provided above.`;
  }

  private buildHintPrompt(
    questionText: string,
    options: Record<string, string>,
    correctAnswer: string
  ): string {
    const optionsText = Object.entries(options)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');

    return `You are an expert exam preparation tutor. Provide a HINT to help a student solve the following question.

CRITICAL RULES:
1. NEVER reveal the correct answer (letter or text).
2. NEVER say "The answer is not A" or "Focus on B".
3. Provide conceptual guidance and elimination strategies only.
4. If a student is stuck, give them a "thinking prompt" to trigger their memory.

QUESTION:
${questionText}

OPTIONS:
${optionsText}

Respond ONLY with valid JSON.
{
  "hints": ["Hint 1 focusing on the core concept", "Hint 2 triggering a specific memory or rule"],
  "tips": ["One or two exam tips related to this type of question"],
  "solvingStrategy": "A general logical strategy to eliminate wrong options and find the right one"
}`;
  }

  private buildExtractionPrompt(text: string): string {
    return `You are an expert AI assistant specialized in extracting Multiple Choice Questions (MCQs) from raw text.
Your goal is to parse the provided text and extract ALL questions into a structured JSON format.

TEXT TO PARSE:
${text}

FORMAT REQUIREMENTS:
Each question MUST have:
1. questionText: The full text of the question.
2. options: An object with keys "A", "B", "C", and "D".
3. correctAnswer: The single letter (A, B, C, or D).
4. difficulty: "Easy", "Medium", or "Hard".
5. topic: A short category name for the question.

RULES:
- If difficulty is not apparent, default to "Medium".
- If topic is unknown, use "General".
- Ensure options are cleaned of their labels (e.g., "A. Option" should be "Option").
- Respond ONLY with a JSON array of question objects. No markdown, no explanation.

Example Output:
[
  {
    "questionText": "What is the capital of France?",
    "options": { "A": "London", "B": "Paris", "C": "Berlin", "D": "Madrid" },
    "correctAnswer": "B",
    "difficulty": "Easy",
    "topic": "Geography"
  }
]`;
  }
}

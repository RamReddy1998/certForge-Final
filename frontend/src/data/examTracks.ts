import type { ExamTrack } from '../types';

export const EXAM_TRACKS: ExamTrack[] = [
  // ── DOMAIN 1: Organizational Complexity (26%) ──────────────────
  {
    id: 'track-d1-multi-account',
    name: 'Multi-Account Mastery',
    description: 'SCPs, Control Tower, landing zones, and centralized networking for enterprise multi-account governance.',
    domainId: 'domain1',
    caseIds: ['securebank', 'landingzone', 'hybridcorp'],
    estimatedMinutes: 15,
    difficultyLabel: 'Intermediate',
  },
  {
    id: 'track-d1-security-posture',
    name: 'Enterprise Security Posture',
    description: 'GuardDuty, Config, Security Hub, and KMS across 12 accounts — building defense-in-depth.',
    domainId: 'domain1',
    caseIds: ['securebank', 'fincore', 'medihealth'],
    estimatedMinutes: 15,
    difficultyLabel: 'Advanced',
  },
  {
    id: 'track-d1-data-governance',
    name: 'Data Governance at Scale',
    description: 'Lake Formation, Glue, OpenSearch, and fine-grained data lake security across 50 teams.',
    domainId: 'domain1',
    caseIds: ['datalake', 'searchplatform', 'dataforge'],
    estimatedMinutes: 15,
    difficultyLabel: 'Advanced',
  },

  // ── DOMAIN 2: Design for New Solutions (29%) ───────────────────
  {
    id: 'track-d2-serverless',
    name: 'Serverless-First Architecture',
    description: 'Lambda, API Gateway, AppSync, and DynamoDB — building cloud-native event-driven systems from scratch.',
    domainId: 'domain2',
    caseIds: ['startupcloud', 'serverlessapi', 'edulearn'],
    estimatedMinutes: 15,
    difficultyLabel: 'Foundational',
  },
  {
    id: 'track-d2-global-scale',
    name: 'Global Scale Architecture',
    description: 'Multi-region active-active, CloudFront, Route 53 routing policies — serving 30 countries with zero downtime.',
    domainId: 'domain2',
    caseIds: ['retailglobal', 'techflix', 'routemaster'],
    estimatedMinutes: 15,
    difficultyLabel: 'Intermediate',
  },
  {
    id: 'track-d2-database',
    name: 'Database Deep Dive',
    description: 'Aurora Global, DynamoDB + DAX, ElastiCache Redis — selecting and architecting the right database.',
    domainId: 'domain2',
    caseIds: ['fincore', 'gamenation', 'shopkart'],
    estimatedMinutes: 15,
    difficultyLabel: 'Intermediate',
  },
  {
    id: 'track-d2-streaming',
    name: 'Streaming & Event-Driven',
    description: 'Kinesis, Managed Flink, Step Functions, and SQS FIFO — building reliable event-driven architectures.',
    domainId: 'domain2',
    caseIds: ['kinesiadeep2', 'dataforge', 'stepfunctions2'],
    estimatedMinutes: 15,
    difficultyLabel: 'Intermediate',
  },

  // ── DOMAIN 3: Continuous Improvement (25%) ─────────────────────
  {
    id: 'track-d3-cost-optimization',
    name: 'FinOps & Cost Optimization',
    description: 'Savings Plans, right-sizing, Tag Policies, and architecture changes driving 60% cost reduction.',
    domainId: 'domain3',
    caseIds: ['finops2', 'startupcloud', 'dataforge'],
    estimatedMinutes: 15,
    difficultyLabel: 'Foundational',
  },
  {
    id: 'track-d3-observability',
    name: 'Full-Stack Observability',
    description: 'CloudWatch, X-Ray, EMF, and Synthetics — building comprehensive observability for 200 microservices.',
    domainId: 'domain3',
    caseIds: ['observabilitymaster', 'devsecops', 'fincore'],
    estimatedMinutes: 15,
    difficultyLabel: 'Intermediate',
  },
  {
    id: 'track-d3-cicd-security',
    name: 'DevSecOps Pipeline Mastery',
    description: 'CodePipeline, container scanning, Canary deployments, and automated rollback — secure CI/CD at scale.',
    domainId: 'domain3',
    caseIds: ['devsecops', 'cicdadvanced2', 'sagemakerops2'],
    estimatedMinutes: 15,
    difficultyLabel: 'Intermediate',
  },

  // ── DOMAIN 4: Migration & Modernization (20%) ──────────────────
  {
    id: 'track-d4-migration',
    name: 'Enterprise Migration Playbook',
    description: 'MGN, DMS with CDC, Snowball, and 7 Rs strategy — migrating 500 servers in 90 days.',
    domainId: 'domain4',
    caseIds: ['migrocorp', 'datalake', 'securebank'],
    estimatedMinutes: 15,
    difficultyLabel: 'Intermediate',
  },
  {
    id: 'track-d4-modernization',
    name: 'Modernisation: Lift-to-Cloud-Native',
    description: 'Replatform to containers, serverless, and managed services — the journey from monolith to microservices.',
    domainId: 'domain4',
    caseIds: ['startupcloud', 'devsecops', 'shopkart'],
    estimatedMinutes: 15,
    difficultyLabel: 'Advanced',
  },
];

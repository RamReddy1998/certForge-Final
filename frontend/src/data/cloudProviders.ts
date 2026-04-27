// ─────────────────────────────────────────────────────────────────────────────
// CLOUD PROVIDERS CATALOG — AWS, Azure, GCP
// Domain Tree, Certifications, Services Catalog, Cross-Provider Mappings
// ─────────────────────────────────────────────────────────────────────────────

export type CloudProvider = 'AWS' | 'Azure' | 'GCP';
export type CertLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ExamInfo {
  length: string;
  fee: string;
  language: string;
  format: string;
  deliveryMethod: string;
  validity: string;
  contentUrl?: string;
  prerequisites?: string;
  eligibility?: string;
  recommendedExperience?: string;
}

export interface CloudCertification {
  id: string;
  name: string;
  shortName: string;
  provider: CloudProvider;
  level: CertLevel;
  icon: string;
  color: string;
  description: string;
  domains: CertDomain[];
  examDetails?: {
    standard: ExamInfo;
    renewal: ExamInfo;
  };
}

export interface CertDomain {
  id: string;
  sectionId?: string; // New field for syllabus mapping
  name: string;
  percentage: number;
  topics: CertTopic[];
}

export interface CertTopic {
  name: string;
  subtopics: string[];
}

export interface CloudService {
  id: string;
  name: string;
  provider: CloudProvider;
  category: string;
  unifiedDomain: string;
  description: string;
  icon: string;
  useCases: string[];
  equivalents: { provider: CloudProvider; service: string }[];
  keyFeatures: string[];
  when: string[];
  notWhen: string[];
}

// ── Unified Domain Categories ──────────────────────────────────────────────

export const UNIFIED_DOMAINS = [
  { id: 'iam', label: 'Identity & Access', icon: '🔐', color: '#ff9500' },
  { id: 'compute', label: 'Compute', icon: '⚙️', color: '#4d9fff' },
  { id: 'storage', label: 'Storage', icon: '💾', color: '#34d58a' },
  { id: 'networking', label: 'Networking', icon: '🔗', color: '#00c6ff' },
  { id: 'security', label: 'Security', icon: '🛡️', color: '#ff5b6b' },
  { id: 'monitoring', label: 'Monitoring & Observability', icon: '📊', color: '#b06aff' },
  { id: 'database', label: 'Database', icon: '🗄️', color: '#ffd60a' },
  { id: 'aiml', label: 'AI / ML', icon: '🧠', color: '#ff9500' },
  { id: 'devops', label: 'DevOps & CI/CD', icon: '🚀', color: '#34d58a' },
  { id: 'migration', label: 'Migration', icon: '🔄', color: '#4d9fff' },
];

// ── AWS Certifications ─────────────────────────────────────────────────────

export const AWS_CERTIFICATIONS: CloudCertification[] = [
  {
    id: 'aws-clf',
    name: 'AWS Certified Cloud Practitioner',
    shortName: 'CLF-C02',
    provider: 'AWS',
    level: 'Beginner',
    icon: '☁️',
    color: '#ff9900',
    description: 'Foundational understanding of AWS Cloud concepts, services, and terminology.',
    examDetails: {
      standard: {
        length: '90 minutes',
        fee: '$100 (plus tax where applicable)',
        language: 'English, Japanese, Korean, Simplified Chinese',
        format: '65 questions; either multiple choice or multiple response',
        deliveryMethod: 'Pearson VUE (Online proctored or onsite)',
        validity: '3 years',
        contentUrl: 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
        prerequisites: 'None',
        recommendedExperience: '6 months of exposure to the AWS Cloud'
      },
      renewal: {
        length: '90 minutes',
        fee: '$50 (via 50% discount voucher from previous exam)',
        language: 'English, Japanese, Korean, Simplified Chinese',
        format: '65 questions (latest version of the exam)',
        deliveryMethod: 'Pearson VUE (Online or onsite)',
        validity: '3 years',
        eligibility: 'Current certification holder'
      }
    },
    domains: [
      { id: 'concepts', sectionId: 'Domain 1', name: 'Cloud Concepts', percentage: 24, topics: [{ name: 'Cloud Value', subtopics: ['On-demand', 'Pay-as-you-go', 'Scalability', 'Elasticity'] }] },
      { id: 'security', sectionId: 'Domain 2', name: 'Security and Compliance', percentage: 30, topics: [{ name: 'Shared Responsibility', subtopics: ['IAM', 'Compliance', 'Security Groups'] }] },
      { id: 'tech', sectionId: 'Domain 3', name: 'Cloud Technology and Services', percentage: 34, topics: [{ name: 'Core Services', subtopics: ['EC2', 'S3', 'RDS', 'Lambda', 'VPC'] }] },
      { id: 'billing', sectionId: 'Domain 4', name: 'Billing, Pricing, and Support', percentage: 12, topics: [{ name: 'AWS Support', subtopics: ['Free tier', 'Budgets', 'Cost Explorer'] }] },
    ],
  },
  {
    id: 'aws-saa',
    name: 'AWS Certified Solutions Architect – Associate',
    shortName: 'SAA-C03',
    provider: 'AWS',
    level: 'Intermediate',
    icon: '🏗️',
    color: '#ff9900',
    description: 'Design and deploy well-architected systems on AWS with best practices.',
    examDetails: {
      standard: {
        length: '130 minutes',
        fee: '$150 (plus tax where applicable)',
        language: 'English, French (France), German, Italian, Japanese, Korean, Portuguese (Brazil), Simplified Chinese, Spanish (Spain), Spanish (Latin America), Traditional Chinese',
        format: '65 questions; either multiple choice or multiple response',
        deliveryMethod: 'Pearson VUE (Online or onsite)',
        validity: '3 years',
        contentUrl: 'https://aws.amazon.com/certification/certified-solutions-architect-associate/',
        prerequisites: 'None',
        recommendedExperience: '1 year of hands-on experience designing available, cost-effective, fault-tolerant, and scalable distributed systems on AWS'
      },
      renewal: {
        length: '130 minutes',
        fee: '$75 (via 50% discount voucher from previous exam)',
        language: 'All standard languages supported',
        format: '65 questions (latest version of the exam)',
        deliveryMethod: 'Pearson VUE (Online or onsite)',
        validity: '3 years',
        eligibility: 'Current SAA certification holder'
      }
    },
    domains: [
      { id: 'secure-arch', sectionId: 'Domain 1', name: 'Design Secure Architectures', percentage: 30, topics: [{ name: 'Secure access', subtopics: ['IAM', 'Least privilege', 'Trust'] }] },
      { id: 'resilient-arch', sectionId: 'Domain 2', name: 'Design Resilient Architectures', percentage: 26, topics: [{ name: 'High Availability', subtopics: ['Multi-AZ', 'Auto Scaling', 'ELB'] }] },
      { id: 'performing-arch', sectionId: 'Domain 3', name: 'Design High-Performing Architectures', percentage: 24, topics: [{ name: 'Optimization', subtopics: ['Instance types', 'S3 Performance', 'EBS IOPS'] }] },
      { id: 'cost-arch', sectionId: 'Domain 4', name: 'Design Cost-Optimized Architectures', percentage: 20, topics: [{ name: 'Cost Controls', subtopics: ['Compute Optimizer', 'S3 Storage Lens'] }] },
    ],
  },
  {
    id: 'aws-sap',
    name: 'AWS Certified Solutions Architect – Professional',
    shortName: 'SAP-C02',
    provider: 'AWS',
    level: 'Advanced',
    icon: '🎓',
    color: '#ff9900',
    description: 'Advanced design and optimization of complex distributed systems on AWS.',
    examDetails: {
      standard: {
        length: '180 minutes',
        fee: '$300 (plus tax where applicable)',
        language: 'English, French (France), German, Italian, Japanese, Korean, Portuguese (Brazil), Simplified Chinese, Spanish (Spain), Spanish (Latin America), Traditional Chinese',
        format: '75 questions; either multiple choice or multiple response',
        deliveryMethod: 'Pearson VUE (Online or onsite)',
        validity: '3 years',
        contentUrl: 'https://aws.amazon.com/certification/certified-solutions-architect-professional/',
        prerequisites: 'None',
        recommendedExperience: '2 or more years of hands-on experience designing and deploying cloud architecture on AWS'
      },
      renewal: {
        length: '180 minutes',
        fee: '$150 (via 50% discount voucher from previous exam)',
        language: 'All standard languages supported',
        format: '75 questions (latest version of the exam)',
        deliveryMethod: 'Pearson VUE (Online or onsite)',
        validity: '3 years',
        eligibility: 'Current SAP certification holder'
      }
    },
    domains: [
      { id: 'org-complexity', sectionId: 'Domain 1', name: 'Design for Organizational Complexity', percentage: 26, topics: [{ name: 'Governance', subtopics: ['AWS Organizations', 'Control Tower', 'RAM'] }] },
      { id: 'new-solutions', sectionId: 'Domain 2', name: 'Design for New Solutions', percentage: 29, topics: [{ name: 'Large scale', subtopics: ['Direct Connect', 'Transit Gateway', 'DMS'] }] },
      { id: 'continuous-imp', sectionId: 'Domain 3', name: 'Continuous Improvement', percentage: 25, topics: [{ name: 'Modernization', subtopics: ['Event-driven arch', 'Containerization'] }] },
      { id: 'migration-mod', sectionId: 'Domain 4', name: 'Accelerate Workload Migration', percentage: 20, topics: [{ name: 'Hybrid migration', subtopics: ['Snow family', 'Application Migration Service'] }] },
    ],
  },
];

// ── Azure Certifications ─────────────────────────────────────────────────────

export const AZURE_CERTIFICATIONS: CloudCertification[] = [
  {
    id: 'az-900',
    name: 'Microsoft Azure Fundamentals',
    shortName: 'AZ-900',
    provider: 'Azure',
    level: 'Beginner',
    icon: '🔷',
    color: '#0078d4',
    description: 'Core Azure concepts, services, pricing, and cloud fundamentals.',
    examDetails: {
      standard: {
        length: '45-60 minutes',
        fee: '$99 (varies by region)',
        language: 'English, Japanese, Chinese, Korean, Spanish, German, French',
        format: '40-60 multiple choice/selection questions',
        deliveryMethod: 'Pearson VUE (Online or onsite)',
        validity: 'Lifetime (Fundamentals do not expire)',
        contentUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/',
        prerequisites: 'None',
        recommendedExperience: 'Basic familiarity with cloud computing'
      },
      renewal: {
        length: 'N/A',
        fee: 'Free',
        language: 'All supported languages',
        format: 'Fundamentals do not expire; renewal not required',
        deliveryMethod: 'N/A',
        validity: 'Indefinite',
        eligibility: 'N/A'
      }
    },
    domains: [
      { id: 'concepts', sectionId: 'Part 1', name: 'Describe cloud concepts', percentage: 30, topics: [{ name: 'Cloud Benefits', subtopics: ['HA', 'Scalability', 'Reliability', 'Agility'] }] },
      { id: 'arch-services', sectionId: 'Part 2', name: 'Describe Azure architecture and services', percentage: 40, topics: [{ name: 'Core Architecture', subtopics: ['Regions', 'Availability Zones', 'Resource Groups'] }] },
      { id: 'mgmt-gov', sectionId: 'Part 3', name: 'Describe Azure management and governance', percentage: 30, topics: [{ name: 'Governance', subtopics: ['Tags', 'Blueprints', 'Policy', 'Cost Mgmt'] }] },
    ],
  },
  {
    id: 'az-104',
    name: 'Microsoft Azure Administrator',
    shortName: 'AZ-104',
    provider: 'Azure',
    level: 'Intermediate',
    icon: '⚙️',
    color: '#0078d4',
    description: 'Implement, manage, and monitor Azure environments for organizations.',
    examDetails: {
      standard: {
        length: '100-120 minutes',
        fee: '$165 (varies by region)',
        language: 'English, Chinese (Simplified), Japanese, Korean, German, French, Spanish, Portuguese (Brazil), Russian, Arabic (Saudi Arabia), Chinese (Traditional), Italian',
        format: '40-60 questions; multiple choice, drag and drop, and case studies',
        deliveryMethod: 'Pearson VUE (Online or onsite)',
        validity: '1 year (Associate/Expert level)',
        contentUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/',
        prerequisites: 'None',
        recommendedExperience: '6+ months of hands-on experience administering Azure'
      },
      renewal: {
        length: '45 minutes',
        fee: 'Free',
        language: 'English (Online assessment)',
        format: 'Unproctored online assessment (Microsoft Learn)',
        deliveryMethod: 'Online assessment',
        validity: 'Extended by 1 year',
        eligibility: 'Active AZ-104 holder within 6 months of expiration'
      }
    },
    domains: [
      { id: 'manage-identity', sectionId: 'Part 1', name: 'Manage Azure identities and governance', percentage: 20, topics: [{ name: 'Azure AD', subtopics: ['Users', 'Groups', 'RBAC'] }] },
      { id: 'storage', sectionId: 'Part 2', name: 'Implement and manage storage', percentage: 20, topics: [{ name: 'Data', subtopics: ['Blob', 'Queue', 'Access tiers'] }] },
      { id: 'compute', sectionId: 'Part 3', name: 'Deploy and manage Azure compute resources', percentage: 25, topics: [{ name: 'VMs', subtopics: ['Scale Sets', 'Azure Bastion'] }] },
      { id: 'network', sectionId: 'Part 4', name: 'Implement and manage virtual networking', percentage: 25, topics: [{ name: 'VNets', subtopics: ['VNet peering', 'NSGs'] }] },
      { id: 'monitor', sectionId: 'Part 5', name: 'Monitor and maintain Azure resources', percentage: 10, topics: [{ name: 'Metrics', subtopics: ['Azure Monitor', 'Alerts'] }] },
    ],
  },
  {
    id: 'az-305',
    name: 'Microsoft Azure Solutions Architect Expert',
    shortName: 'AZ-305',
    provider: 'Azure',
    level: 'Advanced',
    icon: '🎓',
    color: '#0078d4',
    description: 'Design advanced Azure solutions addressing compute, network, storage, and identity.',
    examDetails: {
      standard: {
        length: '100-120 minutes',
        fee: '$165 (varies by region)',
        language: 'English, Chinese (Simplified), Japanese, Korean, German, French, Spanish, Portuguese (Brazil), Russian, Arabic (Saudi Arabia), Chinese (Traditional), Italian',
        format: '40-60 questions; multiple choice, case studies, and configuration tasks',
        deliveryMethod: 'Pearson VUE (Online or onsite)',
        validity: '1 year (Associate/Expert level)',
        contentUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-solutions-architect/',
        prerequisites: 'AZ-104 (optional but recommended)',
        recommendedExperience: 'Advanced experience and knowledge of IT operations'
      },
      renewal: {
        length: '45 minutes',
        fee: 'Free',
        language: 'English (Online assessment)',
        format: 'Unproctored online assessment (Microsoft Learn)',
        deliveryMethod: 'Online assessment',
        validity: 'Extended by 1 year',
        eligibility: 'Active AZ-305 holder within 6 months of expiration'
      }
    },
    domains: [
      { id: 'identity-sec', sectionId: 'Part 1', name: 'Design identity, governance, and monitoring solutions', percentage: 30, topics: [{ name: 'PIM', subtopics: ['RBAC', 'Audit'] }] },
      { id: 'data-storage', sectionId: 'Part 2', name: 'Design data storage solutions', percentage: 30, topics: [{ name: 'Relational', subtopics: ['Azure SQL', 'Cosmos DB'] }] },
      { id: 'biz-continuity', sectionId: 'Part 3', name: 'Design business continuity solutions', percentage: 15, topics: [{ name: 'DR', subtopics: ['ASR', 'Backup'] }] },
      { id: 'infra-arch', sectionId: 'Part 4', name: 'Design infrastructure solutions', percentage: 30, topics: [{ name: 'Net', subtopics: ['WAF', 'Front Door'] }] },
    ],
  },
];

// ── GCP Certifications ─────────────────────────────────────────────────────

export const GCP_CERTIFICATIONS: CloudCertification[] = [
  {
    id: 'gcp-cdl',
    name: 'Google Cloud Digital Leader',
    shortName: 'CDL',
    provider: 'GCP',
    level: 'Beginner',
    icon: '🌐',
    color: '#4285f4',
    description: 'Foundation-level understanding of Google Cloud products and how they support transformation.',
    examDetails: {
      standard: {
        length: '90 minutes',
        fee: '$99 (plus tax where applicable)',
        language: 'English, Japanese, Spanish, Portuguese, French',
        format: '50-60 multiple choice/selection questions',
        deliveryMethod: 'Online-proctored or onsite-proctored',
        validity: '3 years',
        contentUrl: 'https://cloud.google.com/learn/certification/cloud-digital-leader',
        prerequisites: 'None',
        recommendedExperience: 'Experience collaborating with technical teams'
      },
      renewal: {
        length: '45 minutes',
        fee: '$60 (plus tax where applicable)',
        language: 'English, Japanese',
        format: '20 multiple choice questions',
        deliveryMethod: 'Online-proctored or onsite-proctored',
        validity: '3 years',
        eligibility: 'Candidates must have an active certification and be within the renewal period'
      }
    },
    domains: [
      {
        id: 'digital-transformation', 
        sectionId: 'Section 1',
        name: 'Digital Transformation with Google Cloud', 
        percentage: 17,
        topics: [
          { name: 'Why Cloud Technology', subtopics: ['Cloud vs On-premise', 'Operational vs Capital expenses', 'Scalability and agility'] },
          { name: 'Transformation Cloud', subtopics: ['Infrastructure', 'Data', 'Application', 'Security transformation'] },
        ],
      },
      {
        id: 'data-innovation', 
        sectionId: 'Section 2',
        name: 'Innovating with Data and Google Cloud', 
        percentage: 30,
        topics: [
          { name: 'Data Management', subtopics: ['Cloud Storage', 'Cloud SQL', 'Cloud Spanner', 'Firestore', 'Bigtable'] },
          { name: 'Data Analytics', subtopics: ['BigQuery', 'Looker', 'Dataproc', 'Dataflow', 'Pub/Sub'] },
          { name: 'AI & Machine Learning', subtopics: ['Vertex AI', 'AutoML', 'Pre-trained APIs'] },
        ],
      },
      {
        id: 'infra-modernization', 
        sectionId: 'Section 3',
        name: 'Infrastructure and Application Modernization', 
        percentage: 23,
        topics: [
          { name: 'Modernizing Infrastructure', subtopics: ['Compute Engine', 'GKE', 'Anthos', 'Bare Metal'] },
          { name: 'Modernizing Applications', subtopics: ['Cloud Run', 'App Engine', 'Cloud Functions', 'API gateway'] },
        ],
      },
      {
        id: 'security-ops', 
        sectionId: 'Section 4',
        name: 'Google Cloud Security and Operations', 
        percentage: 30,
        topics: [
          { name: 'Security & Trust', subtopics: ['Shared responsibility', 'IAM', 'Network security', 'Confidential computing'] },
          { name: 'Cloud Operations', subtopics: ['Cloud Logging', 'Cloud Monitoring', 'Cloud Audit Logs'] },
        ],
      },
    ],
  },
  {
    id: 'gcp-ace',
    name: 'Google Cloud Associate Cloud Engineer',
    shortName: 'ACE',
    provider: 'GCP',
    level: 'Intermediate',
    icon: '🔧',
    color: '#4285f4',
    description: 'Deploy, monitor, and manage solutions on Google Cloud Platform.',
    examDetails: {
      standard: {
        length: '120 minutes',
        fee: '$125 (plus tax where applicable)',
        language: 'English, Japanese, Spanish, Portuguese',
        format: '50-60 multiple choice and multiple select questions',
        deliveryMethod: 'Online-proctored or onsite-proctored',
        validity: '2 years',
        contentUrl: 'https://cloud.google.com/learn/certification/cloud-engineer',
        prerequisites: 'None',
        recommendedExperience: '6+ months of hands-on experience with Google Cloud'
      },
      renewal: {
        length: '120 minutes',
        fee: '$125 (or discounted via voucher)',
        language: 'English, Japanese, Spanish, Portuguese',
        format: '50-60 multiple choice questions',
        deliveryMethod: 'Online-proctored or onsite-proctored',
        validity: '2 years',
        eligibility: 'Active ACE certification holder'
      }
    },
    domains: [
      { id: 'setup', sectionId: 'Section 1', name: 'Setting Up a Cloud Solution Environment', percentage: 20, topics: [{ name: 'Projects & Billing', subtopics: ['Projects', 'IAM', 'Billing'] }] },
      { id: 'plan', sectionId: 'Section 2', name: 'Planning and Configuring a Cloud Solution', percentage: 17, topics: [{ name: 'Compute & Storage', subtopics: ['VMs', 'GKE', 'Cloud Storage'] }] },
      { id: 'deploy', sectionId: 'Section 3', name: 'Deploying and Implementing a Cloud Solution', percentage: 25, topics: [{ name: 'VMs & Networking', subtopics: ['Instance templates', 'VPC'] }] },
      { id: 'operate', sectionId: 'Section 4', name: 'Ensuring Successful Operation', percentage: 20, topics: [{ name: 'Manage Resources', subtopics: ['Monitoring', 'Logging'] }] },
      { id: 'security', sectionId: 'Section 5', name: 'Configuring Access and Security', percentage: 18, topics: [{ name: 'IAM', subtopics: ['Service accounts', 'Roles'] }] },
    ],
  },
  {
    id: 'gcp-pca',
    name: 'Google Cloud Professional Cloud Architect',
    shortName: 'PCA',
    provider: 'GCP',
    level: 'Advanced',
    icon: '🎓',
    color: '#4285f4',
    description: 'Design, develop, and manage robust, secure, scalable, highly-available and dynamic solutions on GCP.',
    examDetails: {
      standard: {
        length: '120 minutes',
        fee: '$200 (plus tax where applicable)',
        language: 'English, Japanese',
        format: '50-60 multiple choice and multiple select questions (includes case studies)',
        deliveryMethod: 'Online-proctored or onsite-proctored',
        validity: '2 years',
        contentUrl: 'https://cloud.google.com/learn/certification/cloud-architect',
        prerequisites: 'None',
        recommendedExperience: '3+ years of industry experience including 1+ years designing and managing GCP solutions'
      },
      renewal: {
        length: '120 minutes',
        fee: '$200 (or discounted via voucher)',
        language: 'English, Japanese',
        format: '50-60 multiple choice questions',
        deliveryMethod: 'Online-proctored or onsite-proctored',
        validity: '2 years',
        eligibility: 'Active PCA certification holder'
      }
    },
    domains: [
      { id: 'design-plan', sectionId: 'Section 1', name: 'Designing and Planning Architecture', percentage: 25, topics: [{ name: 'Tech Arch', subtopics: ['Compute', 'Data', 'Network'] }] },
      { id: 'manage-provision', sectionId: 'Section 2', name: 'Managing and Provisioning Infrastructure', percentage: 15, topics: [{ name: 'IaC', subtopics: ['Terraform', 'Deployment Manager'] }] },
      { id: 'security-compliance', sectionId: 'Section 3', name: 'Designing for Security and Compliance', percentage: 20, topics: [{ name: 'IAM & DLP', subtopics: ['IAM', 'KMS', 'VPC SC'] }] },
      { id: 'analyze-optimize', sectionId: 'Section 4', name: 'Analyzing and Optimizing Processes', percentage: 20, topics: [{ name: 'CI/CD', subtopics: ['Cloud Build', 'Binary Auth'] }] },
      { id: 'manage-impl', sectionId: 'Section 5', name: 'Managing Implementation', percentage: 10, topics: [{ name: 'Deployment', subtopics: ['Blue/Green', 'Canary'] }] },
      { id: 'reliability', sectionId: 'Section 6', name: 'Ensuring Solution Reliability', percentage: 10, topics: [{ name: 'Reliability', subtopics: ['SRE', 'Observability'] }] },
    ],
  },
];

// ── All Certifications ─────────────────────────────────────────────────────

export const ALL_CERTIFICATIONS: CloudCertification[] = [
  ...AWS_CERTIFICATIONS,
  ...AZURE_CERTIFICATIONS,
  ...GCP_CERTIFICATIONS,
];

// ── Multi-Cloud Services Catalog ───────────────────────────────────────────

export const CLOUD_SERVICES: CloudService[] = [
  // ── Identity & Access ────────────────────────────────────────────────────
  {
    id: 'aws-iam', name: 'AWS IAM', provider: 'AWS', category: 'Identity', unifiedDomain: 'iam',
    description: 'Identity and Access Management for fine-grained control over AWS resources.',
    icon: '🛡️',
    useCases: ['Granting least-privilege access', 'Role-based access for services', 'Cross-account federation'],
    equivalents: [{ provider: 'Azure', service: 'Azure Active Directory' }, { provider: 'GCP', service: 'Google Cloud IAM' }],
    keyFeatures: ['Users, Groups, Roles, Policies', 'Attribute-based access control', 'Permission Boundaries', 'SCPs with Organizations'],
    when: ['Fine-grained API-level access control', 'Service-to-service authentication', 'Multi-account governance'],
    notWhen: ['Human user SSO across many accounts (use IAM Identity Center)', 'Simple public apps'],
  },
  {
    id: 'azure-ad', name: 'Azure Active Directory', provider: 'Azure', category: 'Identity', unifiedDomain: 'iam',
    description: 'Cloud identity and access management for Azure and Microsoft 365.',
    icon: '🔷',
    useCases: ['Enterprise SSO', 'B2B collaboration', 'Device management', 'Conditional Access'],
    equivalents: [{ provider: 'AWS', service: 'AWS IAM Identity Center' }, { provider: 'GCP', service: 'Google Cloud Identity' }],
    keyFeatures: ['Single Sign-On', 'Conditional Access', 'Privileged Identity Management', 'Multi-tenant', 'OAuth 2.0 / OIDC'],
    when: ['Microsoft 365 integration', 'Enterprise identity federation', 'Zero-trust implementation'],
    notWhen: ['Simple API authorization only', 'Non-Microsoft ecosystems without hybrid needs'],
  },
  {
    id: 'gcp-iam', name: 'Google Cloud IAM', provider: 'GCP', category: 'Identity', unifiedDomain: 'iam',
    description: 'Fine-grained access control over Google Cloud resources using roles and bindings.',
    icon: '🔑',
    useCases: ['Least-privilege access', 'Workload Identity for GKE', 'Org-level policy enforcement'],
    equivalents: [{ provider: 'AWS', service: 'AWS IAM' }, { provider: 'Azure', service: 'Azure RBAC' }],
    keyFeatures: ['Resource hierarchy (Org → Folder → Project)', 'Predefined & custom roles', 'Workload Identity Federation', 'IAM Conditions'],
    when: ['GCP resource access control', 'Service account management', 'Policy inheritance'],
    notWhen: ['Human user Google Workspace management (use Google Admin)', 'External IdP federation without Workload Identity'],
  },
  // ── Compute ──────────────────────────────────────────────────────────────
  {
    id: 'aws-ec2', name: 'Amazon EC2', provider: 'AWS', category: 'Compute', unifiedDomain: 'compute',
    description: 'Resizable virtual servers in the cloud with hundreds of instance types.',
    icon: '🖥️',
    useCases: ['Web hosting', 'Auto Scaling applications', 'Lift-and-shift migrations', 'High-performance computing'],
    equivalents: [{ provider: 'Azure', service: 'Azure Virtual Machines' }, { provider: 'GCP', service: 'Compute Engine' }],
    keyFeatures: ['700+ instance types', 'Spot/Reserved/On-Demand', 'Auto Scaling Groups', 'Placement Groups'],
    when: ['Custom OS, persistent connections', 'Stateful workloads', 'Lift-and-shift'],
    notWhen: ['Short event-driven tasks (Lambda)', 'Fully managed containers (Fargate)'],
  },
  {
    id: 'azure-vm', name: 'Azure Virtual Machines', provider: 'Azure', category: 'Compute', unifiedDomain: 'compute',
    description: 'On-demand, scalable computing resources in Azure with broad OS support.',
    icon: '🖥️',
    useCases: ['Legacy app lift-and-shift', 'Development and test', 'Extending on-premises datacenter'],
    equivalents: [{ provider: 'AWS', service: 'Amazon EC2' }, { provider: 'GCP', service: 'Compute Engine' }],
    keyFeatures: ['Scale Sets for auto-scaling', 'Availability Zones', 'Spot VMs', 'Azure Hybrid Benefit'],
    when: ['Windows + Linux workloads', 'SAP HANA', 'High-performance workloads'],
    notWhen: ['Pure serverless (use Azure Functions)', 'Containerized microservices (use AKS)'],
  },
  {
    id: 'gcp-ce', name: 'Google Compute Engine', provider: 'GCP', category: 'Compute', unifiedDomain: 'compute',
    description: 'Customizable VMs in Google\'s global infrastructure with per-second billing.',
    icon: '🖥️',
    useCases: ['Custom machine type workloads', 'Batch processing', 'HPC clusters'],
    equivalents: [{ provider: 'AWS', service: 'Amazon EC2' }, { provider: 'Azure', service: 'Azure Virtual Machines' }],
    keyFeatures: ['Custom machine types', 'Lived Spot VMs (Preemptible)', 'Sole-tenant nodes', 'Confidential Computing'],
    when: ['Custom CPU/memory ratios', 'GPU workloads', 'Cost-optimized batch jobs'],
    notWhen: ['Serverless (Cloud Run/Functions)', 'Pure ML training (use Vertex AI)'],
  },
  {
    id: 'aws-lambda', name: 'AWS Lambda', provider: 'AWS', category: 'Serverless', unifiedDomain: 'compute',
    description: 'Event-driven serverless compute — run code without managing servers.',
    icon: 'λ',
    useCases: ['API backends', 'Event processing', 'Data transformation', 'Scheduled automation'],
    equivalents: [{ provider: 'Azure', service: 'Azure Functions' }, { provider: 'GCP', service: 'Cloud Functions \ Cloud Run' }],
    keyFeatures: ['Pay per invocation', 'Up to 15 min timeout', '10 GB memory', 'Provisioned Concurrency'],
    when: ['Short-lived event-driven tasks', 'Unpredictable traffic', 'API backends'],
    notWhen: ['Tasks > 15 minutes', 'Stateful persistent connections', 'Low-latency cold-start sensitive'],
  },
  {
    id: 'azure-functions', name: 'Azure Functions', provider: 'Azure', category: 'Serverless', unifiedDomain: 'compute',
    description: 'Serverless compute for event-driven code in Azure without managing infrastructure.',
    icon: 'ƒ',
    useCases: ['Webhook handlers', 'Timer-based jobs', 'Event Hub processing', 'HTTP API backends'],
    equivalents: [{ provider: 'AWS', service: 'AWS Lambda' }, { provider: 'GCP', service: 'Cloud Functions' }],
    keyFeatures: ['Durable Functions for workflows', 'Consumption/Premium/Dedicated plans', 'Multiple trigger types'],
    when: ['Event-driven microservices', 'Serverless APIs with Durable orchestration'],
    notWhen: ['Long running >10 min tasks on Consumption plan', 'Container-based workloads'],
  },
  {
    id: 'gcp-cr', name: 'Google Cloud Run', provider: 'GCP', category: 'Serverless', unifiedDomain: 'compute',
    description: 'Run containerized applications without managing infrastructure — fully managed.',
    icon: '🏃',
    useCases: ['Containerized APIs', 'Web apps', 'Background workers', 'Scheduled jobs'],
    equivalents: [{ provider: 'AWS', service: 'AWS Fargate' }, { provider: 'Azure', service: 'Azure Container Instances' }],
    keyFeatures: ['Any container language', 'Scale to zero', 'HTTP and gRPC', 'Up to 60 min timeout'],
    when: ['Containerized serverless', 'Event-driven services', 'Rapid deployment'],
    notWhen: ['Long-running stateful services', 'Workloads needing persistent local disk'],
  },
  // ── Storage ──────────────────────────────────────────────────────────────
  {
    id: 'aws-s3', name: 'Amazon S3', provider: 'AWS', category: 'Object Storage', unifiedDomain: 'storage',
    description: 'Highly durable object storage with 11 9s durability and multiple storage classes.',
    icon: '🪣',
    useCases: ['Data lake foundation', 'Static website hosting', 'Backup and archive', 'CDN origin'],
    equivalents: [{ provider: 'Azure', service: 'Azure Blob Storage' }, { provider: 'GCP', service: 'Google Cloud Storage' }],
    keyFeatures: ['11 nines durability', 'Lifecycle policies', 'Object Lock (WORM)', 'Multi-Region Access Points'],
    when: ['Unstructured data storage', 'Data lake', 'Static assets', 'Backups'],
    notWhen: ['Block storage for databases (use EBS)', 'Shared file systems (use EFS)'],
  },
  {
    id: 'azure-blob', name: 'Azure Blob Storage', provider: 'Azure', category: 'Object Storage', unifiedDomain: 'storage',
    description: 'Massively scalable object storage for unstructured data in Microsoft Azure.',
    icon: '🧊',
    useCases: ['Backup and restore', 'Disaster recovery', 'Data archival', 'Big data analytics'],
    equivalents: [{ provider: 'AWS', service: 'Amazon S3' }, { provider: 'GCP', service: 'Google Cloud Storage' }],
    keyFeatures: ['Hot/Cool/Archive tiers', 'Lifecycle management', 'Blob versioning', 'Immutable storage'],
    when: ['Azure-native storage', 'CDN integration with Azure CDN', 'Data Lake Gen2'],
    notWhen: ['Relational data', 'Block storage (use Azure Managed Disks)'],
  },
  {
    id: 'gcp-gcs', name: 'Google Cloud Storage', provider: 'GCP', category: 'Object Storage', unifiedDomain: 'storage',
    description: 'Global, unified, scalable object storage for developers and enterprises.',
    icon: '🪣',
    useCases: ['Data analytics input/output', 'Media serving', 'Backup', 'Static website'],
    equivalents: [{ provider: 'AWS', service: 'Amazon S3' }, { provider: 'Azure', service: 'Azure Blob Storage' }],
    keyFeatures: ['Standard/Nearline/Coldline/Archive tiers', 'Bucket Lock', 'Uniform bucket-level access', 'Object versioning'],
    when: ['GCP-native storage', 'BigQuery source', 'Dataflow pipelines'],
    notWhen: ['Block storage (use Persistent Disk)', 'File storage (use Filestore)'],
  },
  // ── Networking ───────────────────────────────────────────────────────────
  {
    id: 'aws-vpc', name: 'Amazon VPC', provider: 'AWS', category: 'Networking', unifiedDomain: 'networking',
    description: 'Isolated virtual network in AWS Cloud with full control over IP addressing and routing.',
    icon: '🔗',
    useCases: ['Isolate workloads', 'Multi-tier application networking', 'Hybrid connectivity'],
    equivalents: [{ provider: 'Azure', service: 'Azure Virtual Network' }, { provider: 'GCP', service: 'Google Cloud VPC' }],
    keyFeatures: ['Subnets, Route Tables, Internet/NAT Gateways', 'Security Groups + NACLs', 'VPC Peering', 'Transit Gateway'],
    when: ['Any AWS compute workload', 'Network isolation requirements'],
    notWhen: ['Public internet-facing services without VPC requirements'],
  },
  {
    id: 'azure-vnet', name: 'Azure Virtual Network', provider: 'Azure', category: 'Networking', unifiedDomain: 'networking',
    description: 'Private network in Azure enabling secure communication between Azure resources.',
    icon: '🔗',
    useCases: ['VM networking', 'Service integration', 'Hybrid connectivity', 'Microservice isolation'],
    equivalents: [{ provider: 'AWS', service: 'Amazon VPC' }, { provider: 'GCP', service: 'Google Cloud VPC' }],
    keyFeatures: ['NSGs', 'VNet peering', 'Private endpoints', 'Azure Bastion', 'Hub-spoke topology with Virtual WAN'],
    when: ['Azure resource communication', 'Isolating workloads', 'Private connectivity'],
    notWhen: ['Global multi-cloud routing (use Azure Virtual WAN + peering)'],
  },
  {
    id: 'gcp-vpc', name: 'Google Cloud VPC', provider: 'GCP', category: 'Networking', unifiedDomain: 'networking',
    description: 'Global virtual private cloud network spanning all GCP regions without regional scope.',
    icon: '🌐',
    useCases: ['Global private networking', 'GKE cluster networking', 'Private Google Access'],
    equivalents: [{ provider: 'AWS', service: 'Amazon VPC' }, { provider: 'Azure', service: 'Azure Virtual Network' }],
    keyFeatures: ['Global VPC (no regional boundaries)', 'Shared VPC', 'VPC peering', 'Private Service Connect'],
    when: ['Multi-region GCP workloads', 'Kubernetes networking'],
    notWhen: ['On-premises hybrid (use Cloud Interconnect + VPN)'],
  },
  // ── Monitoring ───────────────────────────────────────────────────────────
  {
    id: 'aws-cloudwatch', name: 'Amazon CloudWatch', provider: 'AWS', category: 'Monitoring', unifiedDomain: 'monitoring',
    description: 'Observability for AWS cloud resources with metrics, logs, and alarms.',
    icon: '📊',
    useCases: ['Infrastructure monitoring', 'Log aggregation', 'Custom metrics', 'Automated actions'],
    equivalents: [{ provider: 'Azure', service: 'Azure Monitor' }, { provider: 'GCP', service: 'Google Cloud Monitoring' }],
    keyFeatures: ['Metrics, Logs, Alarms, Dashboards', 'Logs Insights', 'Contributor Insights', 'Synthetics'],
    when: ['AWS resource monitoring', 'Log Search with Insights', 'Alarm-based automation'],
    notWhen: ['APM for code-level tracing (add X-Ray)'],
  },
  {
    id: 'azure-monitor', name: 'Azure Monitor', provider: 'Azure', category: 'Monitoring', unifiedDomain: 'monitoring',
    description: 'Full-stack monitoring for Azure applications and infrastructure resources.',
    icon: '📈',
    useCases: ['Application performance', 'Infrastructure metrics', 'Security monitoring', 'Autoscaling triggers'],
    equivalents: [{ provider: 'AWS', service: 'Amazon CloudWatch' }, { provider: 'GCP', service: 'Google Cloud Monitoring' }],
    keyFeatures: ['Log Analytics Workspace', 'Application Insights', 'Alert rules', 'Workbooks'],
    when: ['Azure workload observability', 'KQL-based log analysis', 'Unified dashboarding'],
    notWhen: ['SIEM (use Microsoft Sentinel)'],
  },
  {
    id: 'gcp-monitoring', name: 'Google Cloud Monitoring', provider: 'GCP', category: 'Monitoring', unifiedDomain: 'monitoring',
    description: 'Unified monitoring, alerting, and dashboarding for GCP and multi-cloud workloads.',
    icon: '📊',
    useCases: ['SLI/SLO tracking', 'Uptime checks', 'Custom dashboards', 'Alerting policies'],
    equivalents: [{ provider: 'AWS', service: 'Amazon CloudWatch' }, { provider: 'Azure', service: 'Azure Monitor' }],
    keyFeatures: ['99.9%+ visibility', 'SLO monitoring', 'Alerting', 'MQL metrics queries'],
    when: ['GKE cluster monitoring', 'SRE practices', 'Multi-cloud observability'],
    notWhen: ['Log search (use Cloud Logging)'],
  },
  // ── Database ─────────────────────────────────────────────────────────────
  {
    id: 'aws-rds', name: 'Amazon RDS / Aurora', provider: 'AWS', category: 'Relational DB', unifiedDomain: 'database',
    description: 'Managed relational database service supporting MySQL, PostgreSQL, Oracle, and Aurora.',
    icon: '🗄️',
    useCases: ['OLTP applications', 'Multi-AZ HA', 'Read replicas for scaling', 'Aurora Global for multi-region'],
    equivalents: [{ provider: 'Azure', service: 'Azure SQL Database' }, { provider: 'GCP', service: 'Cloud SQL / AlloyDB' }],
    keyFeatures: ['Multi-AZ failover', 'Aurora: up to 15 read replicas', 'Serverless v2', 'Global Database'],
    when: ['Relational ACID workloads', 'Complex SQL queries', 'Transactional integrity'],
    notWhen: ['Massive scale key-value (use DynamoDB)', 'NoSQL document workloads'],
  },
  {
    id: 'azure-sql', name: 'Azure SQL Database', provider: 'Azure', category: 'Relational DB', unifiedDomain: 'database',
    description: 'Fully managed SQL Server-based cloud database with built-in intelligence.',
    icon: '🗃️',
    useCases: ['Enterprise SQL workloads', 'App modernization from on-prem SQL Server', 'SaaS applications'],
    equivalents: [{ provider: 'AWS', service: 'Amazon RDS' }, { provider: 'GCP', service: 'Cloud SQL' }],
    keyFeatures: ['Hyperscale tier', 'Serverless compute tier', 'Always Encrypted', 'Active geo-replication'],
    when: ['SQL Server workloads in Azure', 'High availability with automatic failover groups'],
    notWhen: ['PostgreSQL-first workloads (use Azure Database for PostgreSQL)', 'NoSQL data'],
  },
  {
    id: 'gcp-cloud-sql', name: 'Cloud SQL / AlloyDB', provider: 'GCP', category: 'Relational DB', unifiedDomain: 'database',
    description: 'Fully managed relational database service for MySQL, PostgreSQL and SQL Server on GCP.',
    icon: '🗃️',
    useCases: ['MySQL/PostgreSQL workloads', 'High-performance PostgreSQL with AlloyDB', 'GKE database backend'],
    equivalents: [{ provider: 'AWS', service: 'Amazon RDS' }, { provider: 'Azure', service: 'Azure SQL Database' }],
    keyFeatures: ['Automatic failover', 'Read replicas', 'AlloyDB for PostgreSQL: 4x faster', 'CMEK encryption'],
    when: ['Google Cloud-native relational workloads', 'High-performance PostgreSQL'],
    notWhen: ['Global scale NoSQL (use Firestore)', 'Analytics (use BigQuery)'],
  },
  // ── Security ─────────────────────────────────────────────────────────────
  {
    id: 'aws-security-hub', name: 'AWS Security Hub', provider: 'AWS', category: 'Security Posture', unifiedDomain: 'security',
    description: 'Centralized security view aggregating findings from GuardDuty, Inspector, Macie, and more.',
    icon: '🔒',
    useCases: ['Multi-account security posture', 'Compliance standards (CIS, PCI)', 'SIEM integration'],
    equivalents: [{ provider: 'Azure', service: 'Microsoft Defender for Cloud' }, { provider: 'GCP', service: 'Security Command Center' }],
    keyFeatures: ['ASFF standard format', 'Organizations auto-enable', 'Compliance scores', '75+ native integrations'],
    when: ['Multi-account security visibility', 'Compliance reporting', 'Finding aggregation'],
    notWhen: ['SIEM (use Security Hub + SIEM partner)', 'Incident response (use Detective)'],
  },
  {
    id: 'azure-defender', name: 'Microsoft Defender for Cloud', provider: 'Azure', category: 'Security Posture', unifiedDomain: 'security',
    description: 'Unified cloud security posture management and workload protection platform.',
    icon: '🛡️',
    useCases: ['Multi-cloud security posture', 'Regulatory compliance', 'Threat protection for VMs, DBs, Containers'],
    equivalents: [{ provider: 'AWS', service: 'AWS Security Hub' }, { provider: 'GCP', service: 'Security Command Center' }],
    keyFeatures: ['Secure Score', 'Multi-cloud support (AWS, GCP)', 'Workload protections', 'Just-in-time VM access'],
    when: ['Azure security posture', 'Multi-cloud unified security', 'Compliance scoring'],
    notWhen: ['SIEM (use Microsoft Sentinel)'],
  },
  {
    id: 'gcp-scc', name: 'Security Command Center', provider: 'GCP', category: 'Security Posture', unifiedDomain: 'security',
    description: 'Centralized security risk platform for Google Cloud with threat detection and remediation.',
    icon: '🔍',
    useCases: ['GCP security posture', 'Threat detection', 'Compliance monitoring', 'Vulnerability management'],
    equivalents: [{ provider: 'AWS', service: 'AWS Security Hub' }, { provider: 'Azure', service: 'Microsoft Defender for Cloud' }],
    keyFeatures: ['Asset inventory', 'Vulnerability scanning', 'Event Threat Detection', 'Compliance dashboards'],
    when: ['GCP security visibility', 'Org-level threat monitoring'],
    notWhen: ['SIEM use case (integrate with Chronicle)'],
  },
  // ── AI/ML ────────────────────────────────────────────────────────────────
  {
    id: 'aws-sagemaker', name: 'Amazon SageMaker', provider: 'AWS', category: 'ML Platform', unifiedDomain: 'aiml',
    description: 'Fully managed ML platform to build, train, and deploy machine learning models at scale.',
    icon: '🧠',
    useCases: ['Model training', 'Managed Jupyter notebooks', 'MLOps pipelines', 'Real-time inference endpoints'],
    equivalents: [{ provider: 'Azure', service: 'Azure Machine Learning' }, { provider: 'GCP', service: 'Vertex AI' }],
    keyFeatures: ['Studio IDE', 'AutoML Autopilot', 'Feature Store', 'Model Registry', 'Shadow testing'],
    when: ['End-to-end ML lifecycle on AWS', 'Large-scale distributed training'],
    notWhen: ['Simple predictions (use Rekognition/Comprehend APIs)', 'Data transformation only'],
  },
  {
    id: 'azure-ml', name: 'Azure Machine Learning', provider: 'Azure', category: 'ML Platform', unifiedDomain: 'aiml',
    description: 'Enterprise-grade machine learning service for building, training, and deploying models.',
    icon: '🧠',
    useCases: ['AutoML', 'Model interpretability', 'Responsible AI', 'MLOps with Azure DevOps'],
    equivalents: [{ provider: 'AWS', service: 'Amazon SageMaker' }, { provider: 'GCP', service: 'Vertex AI' }],
    keyFeatures: ['Designer (drag-and-drop)', 'AutoML', 'Pipelines', 'Model registry', 'Managed online endpoints'],
    when: ['Azure-native ML workflows', 'Responsible AI requirements', 'OpenAI integration'],
    notWhen: ['Simple inference APIs (use Azure Cognitive Services / OpenAI)'],
  },
  {
    id: 'gcp-vertex', name: 'Vertex AI', provider: 'GCP', category: 'ML Platform', unifiedDomain: 'aiml',
    description: 'Unified AI platform on Google Cloud for building, deploying, and managing ML models.',
    icon: '🤖',
    useCases: ['Gemini API integration', 'AutoML', 'Custom model training', 'Model Garden'],
    equivalents: [{ provider: 'AWS', service: 'Amazon SageMaker' }, { provider: 'Azure', service: 'Azure Machine Learning' }],
    keyFeatures: ['Vertex AI Model Garden', 'AutoML Tables/Vision/NLP', 'Managed Pipelines', 'Feature Store'],
    when: ['GCP ML workflows', 'Gemini Pro integration', 'Large-scale model serving'],
    notWhen: ['Simple AI APIs (use Cloud Vision, Speech-to-Text directly)'],
  },
];

// ── Provider UI Config ──────────────────────────────────────────────────────

export const PROVIDER_CONFIG = {
  AWS: {
    label: 'Amazon Web Services',
    shortLabel: 'AWS',
    icon: '☁️',
    color: '#ff9900',
    colorDim: 'rgba(255,153,0,0.1)',
    gradient: 'linear-gradient(135deg, #ff9900 0%, #ff6600 100%)',
    bgClass: 'provider-aws',
    description: 'The world\'s leading cloud platform with the broadest service catalog.',
    certCount: AWS_CERTIFICATIONS.length,
  },
  Azure: {
    label: 'Microsoft Azure',
    shortLabel: 'Azure',
    icon: '🔷',
    color: '#0078d4',
    colorDim: 'rgba(0,120,212,0.1)',
    gradient: 'linear-gradient(135deg, #0078d4 0%, #0050a0 100%)',
    bgClass: 'provider-azure',
    description: 'Microsoft\'s enterprise-grade cloud, deeply integrated with Microsoft ecosystem.',
    certCount: AZURE_CERTIFICATIONS.length,
  },
  GCP: {
    label: 'Google Cloud Platform',
    shortLabel: 'GCP',
    icon: '🌐',
    color: '#4285f4',
    colorDim: 'rgba(66,133,244,0.1)',
    gradient: 'linear-gradient(135deg, #4285f4 0%, #34a853 100%)',
    bgClass: 'provider-gcp',
    description: 'Google\'s cloud platform powering AI, data analytics, and global infrastructure.',
    certCount: GCP_CERTIFICATIONS.length,
  },
};

export function getCertsByProvider(provider: CloudProvider): CloudCertification[] {
  return ALL_CERTIFICATIONS.filter(c => c.provider === provider);
}

export function getServicesByProvider(provider: CloudProvider): CloudService[] {
  return CLOUD_SERVICES.filter(s => s.provider === provider);
}

export function getServicesByDomain(unifiedDomain: string): CloudService[] {
  return CLOUD_SERVICES.filter(s => s.unifiedDomain === unifiedDomain);
}

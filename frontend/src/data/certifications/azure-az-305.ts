import { CertificationData, RowDef, DomainStat } from '../../types/architecture';

const ARCH_ROWS: RowDef[] = [
  {
    id: 'edge',
    zones: [
      {
        id: 'edge',
        label: 'Internet Edge',
        icon: '🌐',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['frontdoor', 'trafficmgr'],
      }
    ],
  },
  {
    id: 'identity-governance',
    spans: [1, 1],
    zones: [
      {
        id: 'identity',
        label: 'Identity & Access',
        icon: '🔐',
        accentVar: '--orange',
        dimVar: '--o-dim',
        serviceIds: ['entra-id', 'rbac'],
      },
      {
        id: 'governance',
        label: 'Governance',
        icon: '🏛️',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['policy', 'blueprints'],
      },
    ],
  },
  {
    id: 'compute',
    zones: [
      {
        id: 'compute',
        label: 'Compute',
        icon: '⚙️',
        accentVar: '--orange',
        dimVar: '--o-dim',
        serviceIds: ['azure-vms', 'aks', 'app-service'],
      },
    ],
  },
  {
    id: 'storage-db',
    spans: [1, 1],
    zones: [
      {
        id: 'storage',
        label: 'Storage',
        icon: '💾',
        accentVar: '--green',
        dimVar: '--g-dim',
        serviceIds: ['blob-storage', 'files'],
      },
      {
        id: 'database',
        label: 'Database',
        icon: '🗄️',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['sql-db', 'cosmos-db'],
      },
    ],
  },
];

const DOMAIN_STATS: DomainStat[] = [
  { label: 'Identity & Governance', color: '#0078d4', pct: '25%' },
  { label: 'Infrastructure Design', color: '#5e5e5e', pct: '25%' },
  { label: 'Business Continuity', color: '#d13438', pct: '25%' },
  { label: 'Data Integration', color: '#107c10', pct: '25%' },
];

export const AZURE_AZ_305_DATA: CertificationData = {
  id: 'azure-az-305',
  name: 'Microsoft Azure Solutions Architect Expert',
  provider: 'Azure',
  level: 'Advanced',
  archRows: ARCH_ROWS,
  domainStats: DOMAIN_STATS,
  services: {
    'entra-id': {
      id: 'entra-id', label: 'Microsoft Entra ID', icon: '🆔',
      desc: 'Formerly Azure AD. Cloud-based identity and access management service.',
      topicId: 'identity', domainId: 'domain1',
      when: ['Managing users and app access', 'Federated login'],
      not: ['When you need a local AD (use Domain Services)'],
      tips: ['Use P2 for Privileged Identity Management (PIM)'],
    },
    'aks': {
      id: 'aks', label: 'Azure Kubernetes Service', icon: '☸️',
      desc: 'Highly available, secure, and fully managed Kubernetes service.',
      topicId: 'compute', domainId: 'domain2',
      when: ['Microservices', 'Portable container applications'],
      not: ['When you only need a simple web app (use App Service)'],
      tips: ['Use Azure CNI for deep networking control'],
    },
    'frontdoor': {
      id: 'frontdoor', label: 'Azure Front Door', icon: '🚪',
      desc: 'Global, scalable entry point for web apps.',
      topicId: 'networking', domainId: 'domain1',
      when: ['Global load balancing', 'WAF at the edge'],
      not: ['When you only need regional balancing'],
      tips: ['Front Door is Layer 7'],
    },
    'sql-db': {
      id: 'sql-db', label: 'Azure SQL Database', icon: '💽',
      desc: 'Fully managed relational database with AI-powered features.',
      topicId: 'database', domainId: 'domain4',
      when: ['Cloud-native relational data'],
      not: ['When you need full SQL Server control (use SQL Managed Instance)'],
      tips: ['Business Critical tier for highest performance'],
    },
  },
  domains: [
    {
      id: 'domain1', number: 1, label: 'Design Identity, Governance, and Monitoring Solutions', shortLabel: 'Identity & Gov', percentage: 25, color: '#0078d4', colorDim: 'rgba(0, 120, 212, 0.1)', icon: '🆔',
      topics: [
        { id: 'identity', label: 'Identity Design', icon: '👤', serviceIds: ['entra-id'], domainId: 'domain1' },
      ]
    },
    {
      id: 'domain2', number: 2, label: 'Design Data Storage Solutions', shortLabel: 'Data Storage', percentage: 25, color: '#107c10', colorDim: 'rgba(16, 124, 16, 0.1)', icon: '💾',
      topics: [
        { id: 'database', label: 'Relational DBs', icon: '🗄️', serviceIds: ['sql-db'], domainId: 'domain2' },
      ]
    },
  ],
  caseStudies: [],
  examTracks: [],
  quickRefCards: [],
};

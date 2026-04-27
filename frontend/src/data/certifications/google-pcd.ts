import { CertificationData, RowDef, DomainStat } from '../../types/architecture';

const ARCH_ROWS: RowDef[] = [
  {
    id: 'edge',
    zones: [
      {
        id: 'edge',
        label: 'Global Edge Networking',
        icon: '🌍',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['cloud-lb', 'cloud-cdn', 'cloud-dns'],
      }
    ],
  },
  {
    id: 'identity-sec',
    spans: [1, 1],
    zones: [
      {
        id: 'identity-iam',
        label: 'Identity & Security',
        icon: '🛡️',
        accentVar: '--orange',
        dimVar: '--o-dim',
        serviceIds: ['cloud-iam', 'secret-mgr'],
      },
      {
        id: 'governance',
        label: 'Policy & Governance',
        icon: '🏛️',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['resource-mgr', 'org-policy'],
      },
    ],
  },
  {
    id: 'compute',
    zones: [
      {
        id: 'compute',
        label: 'Compute Solutions',
        icon: '⚙️',
        accentVar: '--orange',
        dimVar: '--o-dim',
        serviceIds: ['gce', 'gke', 'cloud-run', 'cloud-functions'],
      },
    ],
  },
  {
    id: 'data-ml',
    spans: [1, 1],
    zones: [
      {
        id: 'data',
        label: 'Data Storage',
        icon: '💾',
        accentVar: '--green',
        dimVar: '--g-dim',
        serviceIds: ['gcs', 'cloud-sql', 'bigtable', 'spanner'],
      },
      {
        id: 'ai-ml',
        label: 'Analytics & AI/ML',
        icon: '📊',
        accentVar: '--purple',
        dimVar: '--p-dim',
        serviceIds: ['bigquery', 'vertex-ai'],
      },
    ],
  },
];

const DOMAIN_STATS: DomainStat[] = [
  { label: 'Designing Solutions', color: '#4285f4', pct: '24%' },
  { label: 'Developing & Peering', color: '#ea4335', pct: '26%' },
  { label: 'Deployment & CI/CD', color: '#fabc05', pct: '25%' },
  { label: 'Reliability & Ops', color: '#34a853', pct: '25%' },
];

export const GOOGLE_PCD_DATA: CertificationData = {
  id: 'google-pcd',
  name: 'Google Cloud Professional Cloud Developer',
  provider: 'Google',
  level: 'Advanced',
  archRows: ARCH_ROWS,
  domainStats: DOMAIN_STATS,
  services: {
    'cloud-run': {
      id: 'cloud-run', label: 'Cloud Run', icon: '🏃',
      desc: 'Fully managed serverless platform for containerized applications.',
      topicId: 'compute', domainId: 'domain1',
      when: ['Writing microservices', 'Handling spikes in web traffic'],
      not: ['When you need full node OS capabilities'],
      tips: ['Stateless, autoscales down to zero'],
    },
    'gke': {
      id: 'gke', label: 'Google Kubernetes Engine', icon: '⚓',
      desc: 'The best managed Kubernetes engine on the planet.',
      topicId: 'compute', domainId: 'domain1',
      when: ['Complex orchestration of microservices', 'Cross-cloud portability'],
      not: ['When you only need a simple container'],
      tips: ['Use GKE Autopilot for easier management'],
    },
    'bigquery': {
      id: 'bigquery', label: 'BigQuery', icon: '🔍',
      desc: 'Serverless, highly-scalable, and cost-effective multi-cloud data warehouse.',
      topicId: 'analytics', domainId: 'domain4',
      when: ['Terabyte and Petabyte analytics', 'Data warehousing'],
      not: ['When you need a transactional (OLTP) database'],
      tips: ['Petabyte scale analytics without indexing'],
    },
    'spanner': {
      id: 'spanner', label: 'Cloud Spanner', icon: '🌍',
      desc: 'Strongly consistent, relational database at global scale.',
      topicId: 'database', domainId: 'domain4',
      when: ['Global strong consistency', 'Unlimited scale relational DB'],
      not: ['When you only need a regional MySQL database'],
      tips: ['Global consistency, relational storage'],
    },
  },
  domains: [
    {
      id: 'domain1', number: 1, label: 'Designing Cloud-native Applications', shortLabel: 'Design', percentage: 24, color: '#4285f4', colorDim: 'rgba(66, 133, 244, 0.1)', icon: '✏️',
      topics: [
        { id: 'compute', label: 'Compute Options', icon: '⚙️', serviceIds: ['cloud-run', 'gke'], domainId: 'domain1' },
      ]
    },
    {
      id: 'domain4', number: 4, label: 'Optimizing Application Performance', shortLabel: 'Performance', percentage: 25, color: '#34a853', colorDim: 'rgba(52, 168, 83, 0.1)', icon: '🚀',
      topics: [
        { id: 'database', label: 'Databases', icon: '💾', serviceIds: ['spanner', 'bigquery'], domainId: 'domain4' },
      ]
    },
  ],
  caseStudies: [],
  examTracks: [],
  quickRefCards: [],
};

import { SERVICES_MAP } from '../services';
import { DOMAINS } from '../domains';
import { CASE_STUDIES } from '../caseStudies';
import { EXAM_TRACKS } from '../examTracks';
import { QR_DATA } from '../quickRef';
import { CertificationData, RowDef, DomainStat } from '../../types/architecture';

const ARCH_ROWS: RowDef[] = [
  {
    id: 'edge-identity',
    spans: [1, 1],
    zones: [
      {
        id: 'edge',
        label: 'Internet Edge',
        icon: '🌐',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['cloudfront', 'route53'],
      },
      {
        id: 'identity',
        label: 'Identity & Access',
        icon: '🔐',
        accentVar: '--orange',
        dimVar: '--o-dim',
        serviceIds: ['iam-orgs', 'iam-identity-center', 'api-gateway'],
      },
    ],
  },
  {
    id: 'governance',
    zones: [
      {
        id: 'governance',
        label: 'Governance & Compliance',
        icon: '🏛️',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['control-tower', 'aws-config', 'cloudtrail', 'lake-formation', 'cloudformation'],
      },
    ],
  },
  {
    id: 'networking',
    zones: [
      {
        id: 'networking',
        label: 'Networking & Connectivity',
        icon: '🔗',
        accentVar: '--cyan',
        dimVar: '--c-dim',
        serviceIds: ['vpc-endpoints', 'transit-gateway', 'elb', 'direct-connect'],
      },
    ],
  },
  {
    id: 'compute-cicd',
    spans: [3, 2],
    zones: [
      {
        id: 'compute',
        label: 'Compute & Containers',
        icon: '⚙️',
        accentVar: '--orange',
        dimVar: '--o-dim',
        serviceIds: ['ec2-asg', 'ecs-eks', 'lambda', 'app-modernization'],
      },
      {
        id: 'cicd',
        label: 'CI/CD & Automation',
        icon: '🚀',
        accentVar: '--purple',
        dimVar: '--p-dim',
        serviceIds: ['step-functions', 'codepipeline', 'ssm'],
      },
    ],
  },
  {
    id: 'integration',
    zones: [
      {
        id: 'integration',
        label: 'Integration & Messaging',
        icon: '📨',
        accentVar: '--yellow',
        dimVar: '--y-dim',
        serviceIds: ['eventbridge-sqs', 'kinesis'],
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
        serviceIds: ['s3', 'efs-fsx', 'storage-gateway'],
      },
      {
        id: 'database',
        label: 'Database',
        icon: '🗄️',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['rds-aurora', 'dynamodb', 'elasticache', 'opensearch'],
      },
    ],
  },
  {
    id: 'analytics-sec-obs',
    spans: [1, 1, 1],
    zones: [
      {
        id: 'analytics',
        label: 'Analytics & AI/ML',
        icon: '📊',
        accentVar: '--purple',
        dimVar: '--p-dim',
        serviceIds: ['emr-glue', 'sagemaker'],
      },
      {
        id: 'security',
        label: 'Security',
        icon: '🔒',
        accentVar: '--red',
        dimVar: '--r-dim',
        serviceIds: ['kms', 'guardduty-macie'],
      },
      {
        id: 'observability',
        label: 'Observability',
        icon: '🔭',
        accentVar: '--cyan',
        dimVar: '--c-dim',
        serviceIds: ['cloudwatch', 'xray'],
      },
    ],
  },
  {
    id: 'ops-iot',
    spans: [1, 1],
    zones: [
      {
        id: 'operations',
        label: 'Operations & Cost',
        icon: '🛠️',
        accentVar: '--yellow',
        dimVar: '--y-dim',
        serviceIds: ['cost-explorer', 'compute-optimizer', 'trusted-advisor'],
      },
      {
        id: 'iot-edge',
        label: 'IoT & Edge',
        icon: '📡',
        accentVar: '--green',
        dimVar: '--g-dim',
        serviceIds: ['iot-greengrass', 'outposts'],
      },
    ],
  },
  {
    id: 'migration',
    zones: [
      {
        id: 'migration',
        label: 'On-Premises & Migration',
        icon: '🏗️',
        accentVar: '--blue',
        dimVar: '--b-dim',
        serviceIds: ['migration-hub', 'mgn', 'dms', 'datasync'],
      },
    ],
  },
];

const DOMAIN_STATS: DomainStat[] = [
  { label: 'D1: Org Complexity', color: '#4d9fff', pct: '26%' },
  { label: 'D2: New Solutions', color: '#ff9500', pct: '29%' },
  { label: 'D3: Improvement', color: '#34d58a', pct: '25%' },
  { label: 'D4: Migration', color: '#b06aff', pct: '20%' },
];

export const AWS_SAP_C02_DATA: CertificationData = {
  id: 'aws-sap-c02',
  name: 'AWS Solutions Architect Professional',
  provider: 'AWS',
  level: 'Advanced',
  archRows: ARCH_ROWS,
  domainStats: DOMAIN_STATS,
  services: SERVICES_MAP,
  domains: DOMAINS,
  caseStudies: CASE_STUDIES,
  examTracks: EXAM_TRACKS,
  quickRefCards: QR_DATA as any,
};

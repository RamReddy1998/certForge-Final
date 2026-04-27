import api from './api';
import { CertificationData } from '../types/architecture';
import { AWS_SAP_C02_DATA } from '../data/certifications/aws-sap-c02';
import { AZURE_AZ_305_DATA } from '../data/certifications/azure-az-305';
import { GOOGLE_PCD_DATA } from '../data/certifications/google-pcd';

const CERT_DATA_REGISTRY: Record<string, CertificationData> = {
  // AWS
  'aws-sap-c02': AWS_SAP_C02_DATA,
  'aws-saa-c03': { ...AWS_SAP_C02_DATA, id: 'aws-saa-c03', name: 'AWS Solutions Architect Associate', level: 'Intermediate' } as CertificationData,
  'aws-clf-c02': { ...AWS_SAP_C02_DATA, id: 'aws-clf-c02', name: 'AWS Cloud Practitioner', level: 'Beginner' } as CertificationData,

  // Azure
  'azure-az-305': AZURE_AZ_305_DATA,
  'azure-az-104': { ...AZURE_AZ_305_DATA, id: 'azure-az-104', name: 'Microsoft Azure Administrator', level: 'Intermediate' } as CertificationData,
  'azure-az-900': { ...AZURE_AZ_305_DATA, id: 'azure-az-900', name: 'Microsoft Azure Fundamentals', level: 'Beginner' } as CertificationData,

  // Google
  'google-pcd': GOOGLE_PCD_DATA,
  'google-pca': { ...GOOGLE_PCD_DATA, id: 'google-pca', name: 'Google Cloud Professional Cloud Architect', level: 'Advanced' } as CertificationData,
  'google-ace': { ...GOOGLE_PCD_DATA, id: 'google-ace', name: 'Google Cloud Associate Cloud Engineer', level: 'Intermediate' } as CertificationData,
  'google-cdl': { ...GOOGLE_PCD_DATA, id: 'google-cdl', name: 'Google Cloud Digital Leader', level: 'Beginner' } as CertificationData,
};

export const studyEngineService = {
  getCertificationData: (certId: string | null): CertificationData | null => {
    if (!certId) return null;
    
    // Exact match
    if (CERT_DATA_REGISTRY[certId]) return CERT_DATA_REGISTRY[certId];
    
    // Fuzzy matching for existing certifications that might not have full data yet
    const certIdLower = certId.toLowerCase();
    
    // Find by provider if exact ID doesn't match
    if (certIdLower.includes('aws')) return AWS_SAP_C02_DATA;
    if (certIdLower.includes('azure') || certIdLower.includes('az-')) return AZURE_AZ_305_DATA;
    if (certIdLower.includes('google') || certIdLower.includes('gcp') || certIdLower.includes('cdl')) return GOOGLE_PCD_DATA;
    
    return AWS_SAP_C02_DATA; // Fallback
  },
  
  getProviderFromId: (certId: string): string => {
    const certIdLower = certId.toLowerCase();
    if (certIdLower.includes('aws')) return 'AWS';
    if (certIdLower.includes('azure') || certIdLower.includes('az-')) return 'Azure';
    if (certIdLower.includes('google') || certIdLower.includes('gcp') || certIdLower.includes('cdl')) return 'Google Cloud';
    return 'Other';
  },

  async getDomainTree(certificationId: string) {
    const res = await api.get(`/study-engine/domain-tree/${certificationId}`);
    return res.data.data;
  },

  async generateAiCaseStudy(certificationId: string, options: { 
    topic?: string; 
    domainId?: string; 
    complexity?: string; 
    serviceName?: string; 
    scenarioCount?: number;
  } = {}) {
    const params = new URLSearchParams();
    if (options.topic) params.set('topic', options.topic);
    if (options.domainId) params.set('domainId', options.domainId);
    if (options.complexity) params.set('complexity', options.complexity);
    if (options.serviceName) params.set('serviceName', options.serviceName);
    if (options.scenarioCount) params.set('scenarioCount', options.scenarioCount.toString());
    
    const res = await api.get(`/study-engine/case-study/${certificationId}?${params.toString()}`);
    return res.data.data;
  },

  async generateAiServiceDetails(certificationId: string, serviceName: string) {
    const res = await api.post(`/study-engine/service-details/${certificationId}`, { serviceName });
    return res.data.data;
  },
  
  async generateServiceComparison(certificationId: string, category: string, aws: string, azure: string, gcp: string) {
    const res = await api.post(`/study-engine/service-compare/${certificationId}`, { category, aws, azure, gcp });
    return res.data.data;
  },

  async generateAiQuickReference(certificationId: string) {
    const res = await api.get(`/study-engine/quick-ref/${certificationId}`);
    return res.data.data;
  },

  async saveLabAttempt(certificationId: string, data: any) {
    const res = await api.post(`/study-engine/case-study/${certificationId}/attempt`, data);
    return res.data.data;
  },

  async getLabHistory(certificationId: string) {
    const res = await api.get(`/study-engine/case-study/${certificationId}/history`);
    return res.data.data;
  }
};

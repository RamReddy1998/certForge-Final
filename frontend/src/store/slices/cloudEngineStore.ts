import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CloudProvider, CertLevel } from '../../data/cloudProviders';

export type EngineTab = 'domains' | 'services' | 'mappings' | 'casestudy' | 'practice' | 'mocktest' | 'readiness' | 'mistakes' | 'concepts';

interface CloudEngineState {
  // Selection flow
  selectedProvider: CloudProvider | null;
  selectedCertId: string | null;
  selectedCertName: string | null;
  selectedCertLevel: CertLevel | null;
  selectedCertColor: string | null;

  // UI state
  activeTab: EngineTab;

  // Actions
  setProvider: (provider: CloudProvider) => void;
  setCertification: (id: string, name: string, level: CertLevel, color: string, activeTab?: EngineTab) => void;
  setActiveTab: (tab: EngineTab) => void;
  goBackToProviders: () => void;
  goBackToCerts: () => void;
  reset: () => void;
}

export const useCloudEngineStore = create<CloudEngineState>()(
  persist(
    (set) => ({
      selectedProvider: null,
      selectedCertId: null,
      selectedCertName: null,
      selectedCertLevel: null,
      selectedCertColor: null,
      activeTab: 'domains',

      setProvider: (provider) =>
        set({
          selectedProvider: provider,
          selectedCertId: null,
          selectedCertName: null,
          selectedCertLevel: null,
          selectedCertColor: null,
          activeTab: 'domains',
        }),

      setCertification: (id, name, level, color, activeTab = 'domains') =>
        set({ selectedCertId: id, selectedCertName: name, selectedCertLevel: level, selectedCertColor: color, activeTab }),

      setActiveTab: (tab) => set({ activeTab: tab }),

      goBackToProviders: () =>
        set({
          selectedProvider: null,
          selectedCertId: null,
          selectedCertName: null,
          selectedCertLevel: null,
          selectedCertColor: null,
          activeTab: 'domains',
        }),

      goBackToCerts: () =>
        set({
          selectedCertId: null,
          selectedCertName: null,
          selectedCertLevel: null,
          selectedCertColor: null,
          activeTab: 'domains',
        }),

      reset: () =>
        set({
          selectedProvider: null,
          selectedCertId: null,
          selectedCertName: null,
          selectedCertLevel: null,
          selectedCertColor: null,
          activeTab: 'domains',
        }),
    }),
    { name: 'certforge-cloud-engine' }
  )
);

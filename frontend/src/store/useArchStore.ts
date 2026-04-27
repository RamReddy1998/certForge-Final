import { create } from 'zustand';
import { ArchView } from '../types/architecture';

interface ArchState {
  activeView: ArchView;
  activeServiceId: string | null;
  activeCaseId: string | null;
  activeTrackId: string | null;
  expandedDomains: string[];
  expandedTopics: string[];

  activeScene: number;
  activeTrackScene: number;
  activeTrackSession: any;

  setActiveView: (view: ArchView) => void;
  setActiveService: (id: string | null) => void;
  
  openCase: (id: string) => void;
  exitCase: () => void;
  advanceScene: () => void;
  
  openTrack: (id: string) => void;
  exitTrack: () => void;
  advanceTrackScene: () => void;

  toggleDomain: (id: string) => void;
  toggleTopic: (id: string) => void;
  resetEngine: () => void;
}

export const useArchStore = create<ArchState>((set, get) => ({
  activeView: 'architecture',
  activeServiceId: null,
  activeCaseId: null,
  activeTrackId: null,
  activeScene: 0,
  activeTrackScene: 0,
  activeTrackSession: null,
  expandedDomains: [],
  expandedTopics: [],

  setActiveView: (view) => set({ activeView: view }),
  setActiveService: (id) => set({ activeServiceId: id }),

  openCase: (id) => set({ activeCaseId: id, activeScene: 0 }),
  exitCase: () => set({ activeCaseId: null, activeScene: 0 }),
  advanceScene: () => set((state) => ({ activeScene: state.activeScene + 1 })),

  openTrack: (id) => set({ activeTrackId: id, activeTrackScene: 0 }),
  exitTrack: () => set({ activeTrackId: null, activeTrackScene: 0 }),
  advanceTrackScene: () => set((state) => ({ activeTrackScene: state.activeTrackScene + 1 })),

  toggleDomain: (id) => set((state) => ({
    expandedDomains: state.expandedDomains.includes(id)
      ? state.expandedDomains.filter((d) => d !== id)
      : [...state.expandedDomains, id],
  })),

  toggleTopic: (id) => set((state) => ({
    expandedTopics: state.expandedTopics.includes(id)
      ? state.expandedTopics.filter((t) => t !== id)
      : [...state.expandedTopics, id],
  })),
  
  resetEngine: () => set({
    activeView: 'architecture',
    activeServiceId: null,
    activeCaseId: null,
    activeTrackId: null,
    activeScene: 0,
    activeTrackScene: 0,
    expandedDomains: [],
    expandedTopics: [],
  }),
}));

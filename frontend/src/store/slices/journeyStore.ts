import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { journeyService } from '../../services/journey.service';

interface UserJourneyState {
  selectedProvider: string | null;
  selectedCertificationId: string | null;
  selectedCertificationName: string | null;
  completedTopics: Record<string, boolean>;
  allProgress: Record<string, Record<string, boolean>>;
  completedLinks: Record<string, boolean>;
  allLinksProgress: Record<string, Record<string, boolean>>;
  smartPracticeTimeSpentSec: number;
  smartPracticeSessions: number;
  externalPlatformPercentage: number | null;
  startedCertIds: string[];
  completedServices: string[];
}

interface JourneyState extends UserJourneyState {
  userProfiles: Record<string, UserJourneyState>;
  currentUserId: string | null;

  loadUser: (userId: string) => void;
  unloadUser: () => void;
  _syncProfile: (partialState: Partial<UserJourneyState>) => void;

  setProvider: (provider: string) => void;
  setCertification: (id: string, name: string) => void;
  markTopicComplete: (topic: string) => void;
  markTopicIncomplete: (topic: string) => void;
  markLinkComplete: (linkId: string) => void;
  markLinkIncomplete: (linkId: string) => void;
  markServiceComplete: (serviceId: string) => void;
  
  addSmartPracticeSession: (timeSpentSec: number) => void;
  setExternalPlatformPercentage: (percentage: number) => void;

  setSelectedProvider: (provider: 'aws' | 'azure' | 'gcp' | null) => void;
  resetJourney: () => void;
  hardClear: () => void;
}

const defaultUserState: UserJourneyState = {
  selectedProvider: null,
  selectedCertificationId: null,
  selectedCertificationName: null,
  completedTopics: {},
  allProgress: {},
  completedLinks: {},
  allLinksProgress: {},
  smartPracticeTimeSpentSec: 0,
  smartPracticeSessions: 0,
  externalPlatformPercentage: null,
  startedCertIds: [],
  completedServices: [],
};

export const useJourneyStore = create<JourneyState>()(
  persist(
    (set, get) => ({
      ...defaultUserState,
      userProfiles: {},
      currentUserId: null,

      _syncProfile: (partialState) => {
        let updatedProfile: UserJourneyState | null = null;
        let userId: string | null = null;
        set((state) => {
          const nextState = { ...state, ...partialState };
          if (state.currentUserId) {
            userId = state.currentUserId;
            updatedProfile = {
                selectedProvider: nextState.selectedProvider,
                selectedCertificationId: nextState.selectedCertificationId,
                selectedCertificationName: nextState.selectedCertificationName,
                completedTopics: nextState.completedTopics,
                allProgress: nextState.allProgress,
                completedLinks: nextState.completedLinks,
                allLinksProgress: nextState.allLinksProgress,
                smartPracticeTimeSpentSec: nextState.smartPracticeTimeSpentSec,
                smartPracticeSessions: nextState.smartPracticeSessions,
                externalPlatformPercentage: nextState.externalPlatformPercentage,
                startedCertIds: nextState.startedCertIds,
                completedServices: nextState.completedServices,
            };
            nextState.userProfiles = {
              ...state.userProfiles,
              [userId]: updatedProfile
            };
          }
          return nextState;
        });

        if (userId && updatedProfile) {
          journeyService.syncJourneyState(updatedProfile);
        }
      },

      loadUser: async (userId: string) => {
        set(state => {
          const profile = state.userProfiles[userId] || { ...defaultUserState };
          return {
            ...profile,
            currentUserId: userId,
          };
        });

        try {
          const serverState = await journeyService.getJourneyState();
          if (serverState && Object.keys(serverState).length > 0) {
            set(state => {
              if (state.currentUserId !== userId) return state;
              const merged = { ...state.userProfiles[userId], ...serverState } as UserJourneyState;
              return {
                ...state,
                ...merged,
                userProfiles: { ...state.userProfiles, [userId]: merged }
              };
            });
          }
        } catch (e) {
          console.error("Failed to merge server journey state", e);
        }
      },

      unloadUser: () => {
        set({
           ...defaultUserState,
           currentUserId: null
        });
      },

      setProvider: (provider) => get()._syncProfile({ selectedProvider: provider }),
      
      setCertification: (id, name) => {
        const currentStarted = get().startedCertIds || [];
        const newStarted = currentStarted.includes(id) ? currentStarted : [...currentStarted, id];
        
        get()._syncProfile({ 
          selectedCertificationId: id, 
          selectedCertificationName: name, 
          completedTopics: get().allProgress[id] || {},
          completedLinks: get().allLinksProgress[id] || {},
          startedCertIds: newStarted
        });
      },
      
      markTopicComplete: (topic) => {
        const newTopics = { ...get().completedTopics, [topic]: true };
        get()._syncProfile({
          completedTopics: newTopics,
          allProgress: { ...get().allProgress, [get().selectedCertificationId!]: newTopics }
        });
      },

      markTopicIncomplete: (topic) => {
        const newTopics = { ...get().completedTopics };
        delete newTopics[topic];
        get()._syncProfile({
          completedTopics: newTopics,
          allProgress: { ...get().allProgress, [get().selectedCertificationId!]: newTopics }
        });
      },

      markLinkComplete: (linkId) => {
        const newLinks = { ...get().completedLinks, [linkId]: true };
        get()._syncProfile({
          completedLinks: newLinks,
          allLinksProgress: { ...get().allLinksProgress, [get().selectedCertificationId!]: newLinks }
        });
      },

      markLinkIncomplete: (linkId) => {
        const newLinks = { ...get().completedLinks };
        delete newLinks[linkId];
        get()._syncProfile({
          completedLinks: newLinks,
          allLinksProgress: { ...get().allLinksProgress, [get().selectedCertificationId!]: newLinks }
        });
      },

      markServiceComplete: (serviceId: string) => {
        const current = get().completedServices || [];
        if (!current.includes(serviceId)) {
          get()._syncProfile({ completedServices: [...current, serviceId] });
        }
      },

      addSmartPracticeSession: (timeSpentSec) => {
        get()._syncProfile({
          smartPracticeTimeSpentSec: get().smartPracticeTimeSpentSec + timeSpentSec,
          smartPracticeSessions: get().smartPracticeSessions + 1,
        });
      },

      setExternalPlatformPercentage: (percentage) => {
        get()._syncProfile({ externalPlatformPercentage: percentage });
      },

      setSelectedProvider: (provider) => {
        get()._syncProfile({ selectedProvider: provider });
      },

      resetJourney: () => {
        get()._syncProfile({
          selectedProvider: null,
          selectedCertificationId: null,
          selectedCertificationName: null,
          completedTopics: {},
          completedLinks: {},
          // intentionally keeping allProgress/allLinksProgress so history is retained
          smartPracticeTimeSpentSec: 0,
          smartPracticeSessions: 0,
          externalPlatformPercentage: null,
        });
      },
      
      hardClear: () => {
        // Full wipe out of the active flow
        get()._syncProfile({ ...defaultUserState });
      }
    }),
    {
      name: 'certforge-journey',
    }
  )
);

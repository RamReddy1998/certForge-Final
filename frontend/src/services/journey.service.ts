import api from './api';

export const journeyService = {
  async getJourneyState() {
    try {
      const res = await api.get('/journey');
      return res.data.data;
    } catch {
      return null;
    }
  },
  
  async syncJourneyState(state: any) {
    try {
      const res = await api.post('/journey', { journeyState: state });
      return res.data.data;
    } catch {
      return null; // Fire and forget mostly
    }
  }
};

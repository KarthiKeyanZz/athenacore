import { create } from 'zustand'

export const useStore = create((set, get) => ({
  threats: [],
  logs: [],
  latestExplanation: null,
  isConnected: false,
  stats: {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  },

  setConnected: (status) => set({ isConnected: status }),

  addThreat: (threatData) => set((state) => {
    const newThreats = [threatData, ...state.threats].slice(0, 100);
    const newStats = { ...state.stats };
    const sev = threatData.severity;
    if (sev && newStats.hasOwnProperty(sev)) {
      newStats[sev] = (newStats[sev] || 0) + 1;
    }
    return {
      threats: newThreats,
      stats: newStats,
      latestExplanation: threatData.llm_explanation || state.latestExplanation,
    };
  }),

  addLog: (logData) => set((state) => ({
    logs: [{ ...logData, received_at: logData.received_at || new Date().toISOString() }, ...state.logs].slice(0, 500),
  })),

  clearData: () => set({
    threats: [],
    logs: [],
    latestExplanation: null,
    stats: { critical: 0, high: 0, medium: 0, low: 0 },
    isConnected: false,
  }),
}))

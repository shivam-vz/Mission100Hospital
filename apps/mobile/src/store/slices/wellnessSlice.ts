import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface WellnessState {
  healthScore: number;
  riskLevel: string;
  happinessScore: number;
  longevityScore: number;
  bmi: number;
  dailySteps: number;
}

const initialState: WellnessState = {
  healthScore: 82,
  riskLevel: 'Low',
  happinessScore: 78,
  longevityScore: 85,
  bmi: 23.4,
  dailySteps: 7200,
};

const wellnessSlice = createSlice({
  name: 'wellness',
  initialState,
  reducers: {
    setWellnessData(state, action: PayloadAction<Partial<WellnessState>>) {
      return { ...state, ...action.payload };
    },
  },
});

export const { setWellnessData } = wellnessSlice.actions;
export default wellnessSlice.reducer;

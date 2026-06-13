import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ConsultationsState {
  activeConsultation: any | null;
  history: any[];
}

const initialState: ConsultationsState = {
  activeConsultation: null,
  history: [],
};

const consultationsSlice = createSlice({
  name: 'consultations',
  initialState,
  reducers: {
    setActiveConsultation(state, action: PayloadAction<any>) {
      state.activeConsultation = action.payload;
    },
    setHistory(state, action: PayloadAction<any[]>) {
      state.history = action.payload;
    },
  },
});

export const { setActiveConsultation, setHistory } = consultationsSlice.actions;
export default consultationsSlice.reducer;

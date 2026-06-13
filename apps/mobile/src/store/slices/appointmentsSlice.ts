import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AppointmentsState {
  upcoming: any[];
  past: any[];
  loading: boolean;
}

const initialState: AppointmentsState = {
  upcoming: [],
  past: [],
  loading: false,
};

const appointmentsSlice = createSlice({
  name: 'appointments',
  initialState,
  reducers: {
    setAppointments(state, action: PayloadAction<{ upcoming: any[]; past: any[] }>) {
      state.upcoming = action.payload.upcoming;
      state.past = action.payload.past;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
  },
});

export const { setAppointments, setLoading } = appointmentsSlice.actions;
export default appointmentsSlice.reducer;

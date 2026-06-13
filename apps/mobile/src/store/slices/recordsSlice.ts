import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface RecordsState {
  reports: any[];
  prescriptions: any[];
  documents: any[];
}

const initialState: RecordsState = {
  reports: [],
  prescriptions: [],
  documents: [],
};

const recordsSlice = createSlice({
  name: 'records',
  initialState,
  reducers: {
    setRecords(state, action: PayloadAction<Partial<RecordsState>>) {
      return { ...state, ...action.payload };
    },
  },
});

export const { setRecords } = recordsSlice.actions;
export default recordsSlice.reducer;

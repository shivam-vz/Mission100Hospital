import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import wellnessReducer from './slices/wellnessSlice';
import appointmentsReducer from './slices/appointmentsSlice';
import recordsReducer from './slices/recordsSlice';
import consultationsReducer from './slices/consultationsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    wellness: wellnessReducer,
    appointments: appointmentsReducer,
    records: recordsReducer,
    consultations: consultationsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

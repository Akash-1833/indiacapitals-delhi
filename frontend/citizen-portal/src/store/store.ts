import { configureStore } from '@reduxjs/toolkit';
import heritageReducer from './heritageSlice';

export const store = configureStore({
  reducer: {
    heritage: heritageReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

import { configureStore } from '@reduxjs/toolkit';
import authSlice from './authSlice';
import issuesSlice from './issuesSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    issues: issuesSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // This is often used with redux-persist, if you're not using it, this can be removed.
        ignoredActions: ['persist/PERSIST'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});
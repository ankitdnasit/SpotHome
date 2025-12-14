import { configureStore } from '@reduxjs/toolkit'
import { authApi } from '../modules/auth/api/authApi'
import { homeApi } from '../modules/home/api/homeApi'
import { listingsApi } from '../modules/listings/api/listingsApi'
import { builderApi } from '../modules/builder/api/builderApi'
import { leadsApi } from '../modules/leads/api/leadsApi'
import { paymentsApi } from '../modules/payments/api/paymentsApi'
import { notificationsApi } from '../modules/notifications/api/notificationsApi'
import { profileApi } from '../modules/profile/api/profileApi'
import authReducer from '../modules/auth/slice/authSlice'

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [homeApi.reducerPath]: homeApi.reducer,
    [listingsApi.reducerPath]: listingsApi.reducer,
    [builderApi.reducerPath]: builderApi.reducer,
    [leadsApi.reducerPath]: leadsApi.reducer,
    [paymentsApi.reducerPath]: paymentsApi.reducer,
    [notificationsApi.reducerPath]: notificationsApi.reducer,
    [profileApi.reducerPath]: profileApi.reducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
      thunk: true,
    }).concat(
      authApi.middleware,
      homeApi.middleware,
      listingsApi.middleware,
      builderApi.middleware,
      leadsApi.middleware,
      paymentsApi.middleware,
      notificationsApi.middleware,
      profileApi.middleware
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

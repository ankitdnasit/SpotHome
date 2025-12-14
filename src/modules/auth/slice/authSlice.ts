import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { UserProfile } from '../../../shared/types'

interface AuthState {
  user?: UserProfile
  loading: boolean
}

const initialState: AuthState = {
  loading: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<UserProfile | undefined>) {
      state.user = action.payload
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },
  },
})

export const { setUser, setLoading } = authSlice.actions
export default authSlice.reducer

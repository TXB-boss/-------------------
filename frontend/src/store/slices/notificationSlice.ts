import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { interactionApi } from '../../api'

export interface NotificationState {
  unreadCount: number
  isLoading: boolean
}

const initialState: NotificationState = {
  unreadCount: 0,
  isLoading: false,
}

export const fetchUnreadCount = createAsyncThunk(
  'notification/fetchUnreadCount',
  async () => {
    const res = await interactionApi.getUnreadCount()
    return res.data || 0
  }
)

export const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setUnreadCount: (state, action) => {
      state.unreadCount = action.payload
    },
    decrementUnreadCount: (state) => {
      state.unreadCount = Math.max(0, state.unreadCount - 1)
    },
    resetUnreadCount: (state) => {
      state.unreadCount = 0
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUnreadCount.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload
        state.isLoading = false
      })
      .addCase(fetchUnreadCount.rejected, (state) => {
        state.isLoading = false
      })
  },
})

export const { setUnreadCount, decrementUnreadCount, resetUnreadCount } = notificationSlice.actions

export default notificationSlice.reducer

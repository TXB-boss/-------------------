import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UserState {
  token: string | null
  userInfo: any | null
  isAuthenticated: boolean
}

const getUserInfoFromStorage = () => {
  try {
    const userInfoStr = localStorage.getItem('userInfo')
    return userInfoStr ? JSON.parse(userInfoStr) : null
  } catch {
    return null
  }
}

const initialState: UserState = {
  token: localStorage.getItem('token'),
  userInfo: getUserInfoFromStorage(),
  isAuthenticated: !!localStorage.getItem('token'),
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload
      state.isAuthenticated = true
      localStorage.setItem('token', action.payload)
    },
    setUserInfo: (state, action: PayloadAction<any>) => {
      state.userInfo = action.payload
      if (action.payload) {
        localStorage.setItem('userInfo', JSON.stringify(action.payload))
      } else {
        localStorage.removeItem('userInfo')
      }
    },
    logout: (state) => {
      state.token = null
      state.userInfo = null
      state.isAuthenticated = false
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    },
  },
})

export const { setToken, setUserInfo, logout } = userSlice.actions
export default userSlice.reducer

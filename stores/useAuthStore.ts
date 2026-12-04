import api from "@/axios/intercepter"
import { create } from "zustand"
import { devtools } from "zustand/middleware"

export interface AuthUser {
  _id: string
  name: string
  email: string
  phone: string
  role: string
}

interface AuthState {
  me: AuthUser | null
  isAuthenticated: boolean
  loading: boolean
  fetchMe: () => Promise<void>
  setMe: (me: AuthUser) => void
  clearAuth: () => void
}

interface AuthResponse {
  success: boolean
  data?: AuthUser
}

export const useAuthStore = create<AuthState>()(
  devtools((set) => ({
    me: null,
    isAuthenticated: false,
    loading: true,

    setMe: (me) =>
      set({
        me,
        isAuthenticated: true,
        loading: false,
      }),

    clearAuth: () =>
      set({
        me: null,
        isAuthenticated: false,
        loading: false,
      }),

    fetchMe: async () => {
      try {
        const response = await api.get<AuthResponse>("/users/me")

        if (response.data?.success && response.data?.data) {
          set({
            me: response.data.data,
            isAuthenticated: true,
            loading: false,
          })
        } else {
          set({
            me: null,
            isAuthenticated: false,
            loading: false,
          })
        }
      } catch {
        set({
          me: null,
          isAuthenticated: false,
          loading: false,
        })
      }
    },
  }))
)

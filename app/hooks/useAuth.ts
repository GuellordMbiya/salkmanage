"use client"
// hooks/useAuth.tsx
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '@/types/user'
import { authService } from '@/lib/api'
import { toast } from 'sonner'
import Cookies from 'js-cookie' // npm install js-cookie

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => Promise<void>
  fetchUser: () => Promise<void>
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isLoading: false,

      login: async (email, password) => {
        try {
          set({ isLoading: true })

          const data = await authService.login(email, password)
          const { user, access, refresh } = data

          // Stocker dans les cookies (pour le middleware)
          Cookies.set('access_token', access, { 
            expires: 7, // 7 jours
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
          })
          Cookies.set('refresh_token', refresh, { 
            expires: 7,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
          })

          set({
            user,
            token: access,
            refreshToken: refresh,
          })

          toast.success('Connexion réussie')
        } catch (error: any) {
          toast.error(error.response?.data?.detail || 'Erreur de connexion')
          throw error
        } finally {
          set({ isLoading: false })
        }
      },

      register: async (data) => {
        try {
          set({ isLoading: true })

          const response = await authService.register(data)
          const { user, access, refresh } = response

          Cookies.set('access_token', access, { expires: 7 })
          Cookies.set('refresh_token', refresh, { expires: 7 })

          set({
            user,
            token: access,
            refreshToken: refresh,
          })

          toast.success('Inscription réussie')
        } catch (error: any) {
          toast.error(error.response?.data?.detail || "Erreur d'inscription")
          throw error
        } finally {
          set({ isLoading: false })
        }
      },

      logout: async () => {
        try {
          // await authService.logout()
        } catch (error) {
          console.error(error)
        } finally {
          // Supprimer les cookies
          Cookies.remove('access_token')
          Cookies.remove('refresh_token')
          
          set({
            user: null,
            token: null,
            refreshToken: null,
          })

          toast.success('Déconnexion réussie')
        }
      },

      fetchUser: async () => {
        try {
          const user = await authService.getCurrentUser()
          set({ user })
        } catch {
          get().logout()
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
      }),
    }
  )
)
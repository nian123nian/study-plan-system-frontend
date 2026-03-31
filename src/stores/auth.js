import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    role: localStorage.getItem('role') || 'STUDENT'
  }),
  actions: {
    setAuth({ token, role }) {
      this.token = token || ''
      this.role = role || 'STUDENT'
      if (this.token) localStorage.setItem('token', this.token)
      else localStorage.removeItem('token')
      localStorage.setItem('role', this.role)
    },
    logout() {
      this.setAuth({ token: '', role: 'STUDENT' })
    }
  }
})


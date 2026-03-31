import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login, logout } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(null)
  const userRole = ref(localStorage.getItem('userRole') || '')

  const doLogin = async (username, password) => {
    try {
      const res = await login({ username, password })
      console.log('登录返回:', res)
      
      if (res && res.token) {
        token.value = res.token
        localStorage.setItem('token', res.token)
        
        // 手动设置用户信息（绕过后端 /auth/current 接口）
        const role = username === 'admin' ? 'ADMIN' : 'STUDENT'
        userInfo.value = { 
          username: username, 
          name: username === 'admin' ? '管理员' : username,
          role: role 
        }
        userRole.value = role
        localStorage.setItem('userRole', role)
      }
      return res
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  }

  const getUserInfo = async () => {
    // 如果已有用户信息，直接返回
    if (userInfo.value) {
      return userInfo.value
    }
    
    // 从 localStorage 恢复用户信息
    const storedRole = localStorage.getItem('userRole')
    if (storedRole) {
      userRole.value = storedRole
      userInfo.value = { role: storedRole }
    }
    
    return userInfo.value
  }

  const doLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('退出失败:', error)
    }
    token.value = ''
    userInfo.value = null
    userRole.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
  }

  return {
    token,
    userInfo,
    userRole,
    doLogin,
    getUserInfo,
    doLogout
  }
})
import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'

const getHomePathByRole = (role) => {
  if (role === 'ADMIN') return '/admin/dashboard'
  return '/student/dashboard'
}

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/Register.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/components/Layout/AppLayout.vue'),
    redirect: () => {
      const role = localStorage.getItem('userRole')
      return getHomePathByRole(role)
    },
    children: [
      // 学生端路由
      {
        path: 'student/dashboard',
        name: 'StudentDashboard',
        component: () => import('@/views/student/Dashboard.vue'),
        meta: { requiresAuth: true, role: 'STUDENT' }
      },
      {
        path: 'student/goal',
        name: 'StudyGoal',
        component: () => import('@/views/student/StudyGoal.vue'),
        meta: { requiresAuth: true, role: 'STUDENT' }
      },
      {
        path: 'student/plan',
        name: 'StudyPlan',
        component: () => import('@/views/student/StudyPlan.vue'),
        meta: { requiresAuth: true, role: 'STUDENT' }
      },
      {
        path: 'student/calendar',
        name: 'StudyCalendar',
        component: () => import('@/views/student/StudyCalendar.vue'),
        meta: { requiresAuth: true, role: 'STUDENT' }
      },
      {
        path: 'student/resource',
        name: 'SharedResource',
        component: () => import('@/views/student/SharedResource.vue'),
        meta: { requiresAuth: true, role: 'STUDENT' }
      },
      {
        path: 'student/posts',
        name: 'PostCenter',
        component: () => import('@/views/student/PostCenter.vue'),
        meta: { requiresAuth: true, role: 'STUDENT' }
      },
      {
        path: 'student/my-posts',
        name: 'MyPosts',
        component: () => import('@/views/student/MyPosts.vue'),
        meta: { requiresAuth: true, role: 'STUDENT' }
      },
      {
        path: 'student/profile',
        name: 'Profile',
        component: () => import('@/views/student/Profile.vue'),
        meta: { requiresAuth: true, role: 'STUDENT' }
      },
      // 管理员端路由
      {
        path: 'admin/dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { requiresAuth: true, role: 'ADMIN' }
      },
      {
        path: 'admin/announcement',
        name: 'AnnouncementManage',
        component: () => import('@/views/admin/AnnouncementManage.vue'),
        meta: { requiresAuth: true, role: 'ADMIN' }
      },
      {
        path: 'admin/student',
        name: 'StudentManage',
        component: () => import('@/views/admin/StudentManage.vue'),
        meta: { requiresAuth: true, role: 'ADMIN' }
      },
      {
        path: 'admin/post',
        name: 'PostManage',
        component: () => import('@/views/admin/PostManage.vue'),
        meta: { requiresAuth: true, role: 'ADMIN' }
      },
      {
        path: 'admin/comment',
        name: 'CommentManage',
        component: () => import('@/views/admin/CommentManage.vue'),
        meta: { requiresAuth: true, role: 'ADMIN' }
      }
    ]
  },
  // 公开路由
  {
    path: '/announcements',
    name: 'Announcements',
    component: () => import('@/views/public/Announcements.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/posts',
    name: 'PostList',
    component: () => import('@/views/public/PostList.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/posts/:id',
    name: 'PostDetail',
    component: () => import('@/views/public/PostDetail.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/resources',
    name: 'ResourceList',
    component: () => import('@/views/public/ResourceList.vue'),
    meta: { requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const userRole = localStorage.getItem('userRole')
  
  if (to.meta.requiresAuth) {
    if (!token) {
      next('/login')
    } else if (to.meta.role && userRole && userRole !== to.meta.role) {
      ElMessage.error('无权限访问')
      next(getHomePathByRole(userRole))
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
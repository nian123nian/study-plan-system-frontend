import request from '@/utils/request'

// ========== 学习目标 ==========
export function getGoalList(params) {
  return request({
    url: '/student/goals/page',
    method: 'post',
    data: params
  })
}

export function addGoal(data) {
  return request({
    url: '/student/goals',
    method: 'post',
    data
  })
}

export function updateGoal(id, data) {
  return request({
    url: `/student/goals/${id}`,
    method: 'put',
    data
  })
}

export function deleteGoal(id) {
  return request({
    url: `/student/goals/${id}`,
    method: 'delete'
  })
}

// ========== 学习计划 ==========
export function getPlanCalendar(year, month) {
  return request({
    url: '/student/plans/calendar',
    method: 'get',
    params: { year, month }
  })
}

export function getPlanList(params) {
  return request({
    url: '/student/plans/page',
    method: 'post',
    data: params
  })
}

export function addPlan(data) {
  return request({
    url: '/student/plans',
    method: 'post',
    data
  })
}

export function updatePlan(id, data) {
  return request({
    url: `/student/plans/${id}`,
    method: 'put',
    data
  })
}

export function deletePlan(id) {
  return request({
    url: `/student/plans/${id}`,
    method: 'delete'
  })
}

export function completePlan(id, data) {
  return request({
    url: `/student/plans/${id}/complete`,
    method: 'post',
    data
  })
}

// ========== 我的帖子 ==========
export function getMyPosts(params) {
  return request({
    url: '/student/posts/my/page',
    method: 'post',
    data: params
  })
}

export function addPost(data) {
  return request({
    url: '/student/posts',
    method: 'post',
    data
  })
}

export function updatePost(id, data) {
  return request({
    url: `/student/posts/${id}`,
    method: 'put',
    data
  })
}

export function deletePost(id) {
  return request({
    url: `/student/posts/${id}`,
    method: 'delete'
  })
}

// ========== 我的资源 ==========
export function getMyResources(params) {
  return request({
    url: '/student/resources/my/page',
    method: 'post',
    data: params
  })
}

export function uploadResource(file, title, description) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('title', title)
  if (description) formData.append('description', description)
  
  return request({
    url: '/student/resources/upload',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function deleteResource(id) {
  return request({
    url: `/student/resources/${id}`,
    method: 'delete'
  })
}
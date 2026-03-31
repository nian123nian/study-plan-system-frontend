import request from '@/utils/request'

// ========== Dashboard ==========
export function getDashboard() {
  return request({
    url: '/admin/dashboard',
    method: 'get'
  })
}

// ========== 公告管理 ==========
export function getAnnouncementList(params) {
  return request({
    url: '/admin/announcements/page',
    method: 'post',
    data: params
  })
}

export function addAnnouncement(data) {
  return request({
    url: '/admin/announcements',
    method: 'post',
    data
  })
}

export function updateAnnouncement(id, data) {
  return request({
    url: `/admin/announcements/${id}`,
    method: 'put',
    data
  })
}

export function deleteAnnouncement(id) {
  return request({
    url: `/admin/announcements/${id}`,
    method: 'delete'
  })
}

// ========== 学生管理 ==========
export function getStudentList(params) {
  return request({
    url: '/admin/students/page',
    method: 'post',
    data: params
  })
}

export function addStudent(data) {
  return request({
    url: '/admin/students',
    method: 'post',
    data
  })
}

export function updateStudent(id, data) {
  return request({
    url: `/admin/students/${id}`,
    method: 'put',
    data
  })
}

export function deleteStudent(id) {
  return request({
    url: `/admin/students/${id}`,
    method: 'delete'
  })
}

// ========== 帖子审核 ==========
export function getPostList(params) {
  return request({
    url: '/admin/posts/page',
    method: 'post',
    data: params
  })
}

export function batchDeletePosts(ids) {
  return request({
    url: '/admin/posts/audit/batch-delete',
    method: 'post',
    data: { ids }
  })
}

export function batchTopPosts(ids, isTop) {
  return request({
    url: '/admin/posts/audit/batch-top',
    method: 'post',
    data: { ids, isTop }
  })
}

// ========== 评论管理 ==========
export function getCommentList(params) {
  return request({
    url: '/admin/comments/page',
    method: 'post',
    data: params
  })
}

export function batchDeleteComments(ids) {
  return request({
    url: '/admin/comments/audit/batch-delete',
    method: 'post',
    data: { ids }
  })
}
import request from '@/utils/request'

export function getAnnouncements() {
  return request({
    url: '/public/announcements',
    method: 'get'
  })
}

export function getPostList(params) {
  return request({
    url: '/public/posts/page',
    method: 'post',
    data: params
  })
}

export function getPostDetail(id) {
  return request({
    url: `/public/posts/${id}`,
    method: 'get'
  })
}

export function getResourceList(params) {
  return request({
    url: '/public/resources/page',
    method: 'post',
    data: params
  })
}

export function downloadResource(id) {
  return request({
    url: `/public/resources/${id}/download`,
    method: 'get',
    responseType: 'blob'
  })
}

export function getComments(postId) {
  return request({
    url: `/public/posts/${postId}/comments`,
    method: 'get'
  })
}

export function addComment(data) {
  return request({
    url: '/comments',
    method: 'post',
    data
  })
}

export function deleteComment(id) {
  return request({
    url: `/comments/${id}`,
    method: 'delete'
  })
}

export function likeComment(id) {
  return request({
    url: `/comments/${id}/like`,
    method: 'post'
  })
}
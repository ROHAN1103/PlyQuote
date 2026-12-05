const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const getToken = () => localStorage.getItem('arav_token')

const hdr = (extra = {}) => {
  const t = getToken()
  return { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}), ...extra }
}

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method, headers: hdr(),
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  if (!res.ok) throw new Error(await res.text() || `Error ${res.status}`)
  return res.status === 204 ? null : res.json()
}

export const api = {
  get:    p     => req('GET',    p),
  post:   (p,b) => req('POST',   p, b),
  put:    (p,b) => req('PUT',    p, b),
  delete: p     => req('DELETE', p),
  async upload(path, fd) {
    const t = getToken()
    const res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: t ? { Authorization: `Bearer ${t}` } : {},
      body: fd,
    })
    if (!res.ok) throw new Error(await res.text())
    return res.json()
  },
}

/**
 * resolveImg — convert any image URL to a fully qualified URL.
 *   /uploads/…  → prefixed with API base (uploaded via admin)
 *   /images/…   → served from Vite public/ (static fallback)
 *   https://…   → returned as-is (external)
 *   empty/null  → empty string
 */
export const resolveImg = (url) => {
  if (!url) return ''
  if (url.startsWith('http')) return url
  if (url.startsWith('/uploads/')) return `${BASE}${url}`
  return url  // /images/… → Vite serves from public/
}

export const authApi = {
  login: (e, p) => api.post('/api/auth/login', { email: e, password: p }),
  me:    ()     => api.get('/api/auth/me'),
}

export const projectsApi = {
  list:        ()       => api.get('/api/projects/'),
  create:      d        => api.post('/api/projects/', d),
  update:      (id, d)  => api.put(`/api/projects/${id}`, d),
  remove:      id       => api.delete(`/api/projects/${id}`),
  uploadImage: (id, f)  => { const fd = new FormData(); fd.append('file', f); return api.upload(`/api/projects/${id}/image`, fd) },
}

export const roomsApi = {
  list:        ()        => api.get('/api/rooms/'),
  update:      (sl, d)   => api.put(`/api/rooms/${sl}`, d),
  uploadImage: (sl, f)   => { const fd = new FormData(); fd.append('file', f); return api.upload(`/api/rooms/${sl}/image`, fd) },
}

export const testimonialsApi = {
  list:   ()       => api.get('/api/testimonials/'),
  create: d        => api.post('/api/testimonials/', d),
  update: (id, d)  => api.put(`/api/testimonials/${id}`, d),
  remove: id       => api.delete(`/api/testimonials/${id}`),
}

export const contentApi = {
  getProcess:    ()       => api.get('/api/content/process'),
  updateProcess: (id, d)  => api.put(`/api/content/process/${id}`, d),
  getFaq:        ()       => api.get('/api/content/faq'),
  createFaq:     d        => api.post('/api/content/faq', d),
  updateFaq:     (id, d)  => api.put(`/api/content/faq/${id}`, d),
  removeFaq:     id       => api.delete(`/api/content/faq/${id}`),
}

export const settingsApi = {
  get:    ()  => api.get('/api/settings/'),
  update: its => api.put('/api/settings/', { settings: its }),
}

export const statsApi = { get: () => api.get('/api/stats') }

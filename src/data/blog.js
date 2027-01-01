import raw from './blog.json'

/** Accepts a list or a `{ blog: [...] }` wrapper, drops duplicates, newest first. */
function loadBlogs() {
  const items = Array.isArray(raw) ? raw : raw?.blog
  if (!Array.isArray(items)) return []

  const seen = new Set()
  const blogs = items.filter((blog) => {
    if (!blog || typeof blog !== 'object') return false
    const identity = JSON.stringify([blog.title, blog.subtitle, blog.sections])
    if (seen.has(identity)) return false
    seen.add(identity)
    return true
  })
  const idOf = (blog) => Number.parseInt(blog.id, 10) || 0
  return blogs.sort((a, b) => idOf(b) - idOf(a))
}

export const blogs = loadBlogs()
export const blogById = (id) => blogs.find((blog) => String(blog.id) === String(id)) ?? null

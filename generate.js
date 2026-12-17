const fs = require('fs')
const path = require('path')

const SITE_URL = 'https://vv-devlog.com'
const repoDir = __dirname

function loadPages() {
  const pagesDir = path.join(repoDir, 'site', 'data', 'pages')
  const firstPath = path.join(pagesDir, '1.json')
  if (!fs.existsSync(firstPath)) {
    console.warn('generate: ' + firstPath + ' not found, skipping sitemap')
    return null
  }
  try {
    const first = JSON.parse(fs.readFileSync(firstPath, 'utf8'))
    const total = first.total || 1
    const pages = [first]
    for (let page = 2; page <= total; page++) {
      const pagePath = path.join(pagesDir, page + '.json')
      if (!fs.existsSync(pagePath)) {
        console.warn('generate: ' + pagePath + ' not found, skipping remaining pages')
        break
      }
      pages.push(JSON.parse(fs.readFileSync(pagePath, 'utf8')))
    }
    return pages
  } catch (error) {
    console.warn('generate: failed to read pages JSON (' + error.message + '), skipping sitemap')
    return null
  }
}

function toW3CDate(value) {
  const parts = String(value).split('.')
  if (parts.length !== 3) return null
  const day = parseInt(parts[0], 10)
  const month = parseInt(parts[1], 10)
  const year = parseInt(parts[2], 10)
  if (!day || !month || !year) return null
  const pad = n => String(n).padStart(2, '0')
  return `${year}-${pad(month)}-${pad(day)}`
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildSitemap(pages) {
  const entries = [
    { path: '/' },
    { path: '/posts/' },
    { path: '/about/' }
  ]
  pages.forEach(pageData => {
    const page = pageData.current || 1
    if (page > 1) {
      entries.push({ path: '/posts/pages/' + page + '/' })
    }
    const posts = pageData.posts || []
    posts.forEach(post => {
      entries.push({
        path: '/posts/' + post.id + '/',
        lastmod: toW3CDate(post.date)
      })
    })
  })
  const urls = entries.map(entry => {
    const lastmod = entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
    return `  <url><loc>${escapeXml(SITE_URL + entry.path)}</loc>${lastmod}</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

function writeSitemap(pages) {
  fs.writeFileSync(path.join(repoDir, 'sitemap.xml'), buildSitemap(pages))
  const postCount = pages.reduce((sum, pageData) => sum + (pageData.posts || []).length, 0)
  console.log(`generate: wrote sitemap.xml (${postCount} posts, ${pages.length} pages)`)
}

function writeRouteShells(pages) {
  const indexHtml = path.join(repoDir, 'index.html')
  if (!fs.existsSync(indexHtml)) {
    console.error('generate: index.html not found in ' + repoDir + ', skipping route shells')
    return
  }
  const routes = ['/home', '/posts', '/about']
  if (pages) {
    pages.forEach(pageData => {
      const page = pageData.current || 1
      if (page > 1) {
        routes.push('/posts/pages/' + page)
      }
      const posts = pageData.posts || []
      posts.forEach(post => {
        routes.push('/posts/' + post.id)
      })
    })
  }
  routes.forEach(route => {
    const dir = path.join(repoDir, route)
    fs.mkdirSync(dir, { recursive: true })
    fs.copyFileSync(indexHtml, path.join(dir, 'index.html'))
    const shellPath = path.join(dir, 'index.html')
    let html = fs.readFileSync(shellPath, 'utf8')
    const canonicalUrl = route === '/home' ? SITE_URL + '/' : SITE_URL + route + '/'
    html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonicalUrl}">`)
    fs.writeFileSync(shellPath, html)
  })
  console.log(`generate: wrote ${routes.length} route shells (HTTP 200 fallback)`)
}

function main() {
  const pages = loadPages()
  writeRouteShells(pages)
  if (pages) {
    writeSitemap(pages)
  }
}

main()

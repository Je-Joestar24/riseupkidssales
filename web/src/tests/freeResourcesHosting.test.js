import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { render } from '../ssg/entry-server.jsx'
import { PRERENDER_PATHS } from '../ssg/prerender-paths.js'
import { applyHiddenPageHead } from '../seo/hiddenPageHead.js'
import { getSeoKeyForPath } from '../seo/pageSeoRoutes.js'
import { applySeoToHtml } from '../seo/buildSeoHeadMarkup.js'
import { canHydrate } from '../utils/hydration.js'
import { ITEM_SHELL_PATH } from '../utils/freeResourceAccess.js'

/** How a direct visit to /recursos and /recursos/<id> is served: the built pages and the host's rules. */
const webRoot = join(dirname(fileURLToPath(import.meta.url)), '../../')
const read = (...parts) => readFileSync(join(webRoot, ...parts), 'utf8')

const UUID = '11111111-1111-4111-8111-111111111111'
const BASE_HTML = '<html><head><title>riseup.kids</title></head><body><div id="root"></div></body></html>'

function cloudFrontUri(uri) {
  const handler = new Function(`${read('cloudfront', 'viewer-request.js')}; return handler`)()
  return handler({ request: { uri } }).uri
}

describe('what the host serves', () => {
  it('both built pages exist in the build list', () => {
    expect(PRERENDER_PATHS).toContain('/recursos')
    expect(PRERENDER_PATHS).toContain(ITEM_SHELL_PATH)
    expect(PRERENDER_PATHS).not.toContain('/videos')
  })

  it('CloudFront sends every experience address to the one shell page', () => {
    expect(cloudFrontUri(`/recursos/${UUID}`)).toBe('/recursos/atividade/index.html')
    expect(cloudFrontUri(`/recursos/${UUID}/`)).toBe('/recursos/atividade/index.html')
    expect(cloudFrontUri('/recursos')).toBe('/recursos/index.html')
    expect(cloudFrontUri('/parents')).toBe('/parents/index.html')
    expect(cloudFrontUri('/recursos/file.png')).toBe('/recursos/file.png')
  })

  it('so do the Netlify-style and Vercel rules, ahead of their catch-all', () => {
    expect(read('public', '_redirects')).toMatch(/\/recursos\/:id\s+\/recursos\/atividade\/index\.html\s+200/)
    const routes = JSON.parse(read('vercel.json')).routes
    const own = routes.findIndex((route) => route.dest === '/recursos/atividade/index.html')
    const all = routes.findIndex((route) => route.src === '/(.*)')
    expect(own).toBeGreaterThan(-1)
    expect(own).toBeLessThan(all)
    expect(`/recursos/${UUID}`).toMatch(new RegExp(`^${routes[own].src}$`))
  })
})

describe('the built pages', () => {
  it('the list is built with the Smoothie card and is findable by search engines', () => {
    const { appHtml } = render('/recursos', { language: 'pt' })
    expect(appHtml).toContain('Strawberry Banana Smoothie')

    const html = applySeoToHtml(BASE_HTML, {
      pathname: '/recursos',
      lang: 'pt',
      seoKey: getSeoKeyForPath('/recursos'),
      appUrl: 'https://riseup.kids',
    })
    expect(html).toContain('<title>Recursos Gratuitos | Rise Up Kids</title>')
    expect(html).toContain('https://riseup.kids/recursos')
    expect(applyHiddenPageHead(BASE_HTML, '/recursos')).toBe(BASE_HTML)
    expect(read('public', 'sitemap.xml')).toContain('/recursos')
    expect(read('public', 'sitemap.xml')).not.toContain('/videos')
  })

  it('the shell holds no experience, no email box and no video, and is not indexed', () => {
    const { appHtml } = render(ITEM_SHELL_PATH, { language: 'pt' })
    expect(appHtml).not.toContain('<iframe')
    expect(appHtml).not.toContain('<input')
    expect(applyHiddenPageHead(BASE_HTML, ITEM_SHELL_PATH)).toContain('noindex')
    expect(read('public', 'sitemap.xml')).not.toContain('atividade')
  })

  it('built HTML is reused only for its own address', () => {
    expect(canHydrate('/recursos', '/recursos')).toBe(true)
    expect(canHydrate('/recursos', '/recursos/')).toBe(true)
    expect(canHydrate(ITEM_SHELL_PATH, `/recursos/${UUID}`)).toBe(true)
    expect(canHydrate(undefined, '/anything')).toBe(true)
    expect(canHydrate('/', `/recursos/${UUID}`)).toBe(false)
    expect(canHydrate(ITEM_SHELL_PATH, '/recursos')).toBe(false)
    expect(read('scripts', 'prerender.mjs')).toContain('__RUK_BUILT_PATH__')
    expect(read('src', 'entries', 'client.jsx')).toContain('canHydrate(window.__RUK_BUILT_PATH__')
  })
})

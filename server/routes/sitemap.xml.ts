// GET /sitemap.xml — the public pages: landing, catalog, every family page and every finished paper's overview.
// Absolute URLs from the app origin. Only pages whose last change is known carry a lastmod (a catalog sync changes none).
import { familyCode } from '#shared/catalog'
import { listPublicPaperItems, loadCatalog } from '../utils/agentApi'
import { appUrl } from '../utils/appUrl'

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export default defineEventHandler(async (event) => {
  const base = appUrl()
  const [catalog, papers] = await Promise.all([loadCatalog(), listPublicPaperItems()])
  const newest = papers.map(p => p.updatedAt).sort().at(-1)?.slice(0, 10)
  const pages: [path: string, lastmod?: string][] = [
    ['/', newest],
    ['/papers', newest],
    ...catalog.families.map((f): [string] => [`/papers/${familyCode(f.number)}`]),
    ...papers.map((p): [string, string] => [`/${p.slug}`, p.updatedAt.slice(0, 10)])
  ]
  const urls = pages.map(([p, lastmod]) => `  <url><loc>${escapeXml(base + p)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`)
  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'cache-control', 'public, max-age=3600')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
})

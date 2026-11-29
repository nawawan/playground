import { Hono } from 'hono';
import { StaticRouter } from 'react-router-dom';
import { renderToString } from 'react-dom/server';
import * as Sentry from '@sentry/cloudflare';
import { BlogTopContainer } from './blog/container/page/blogs/Container';
import BlogContainer from './blog/container/page/blog_id/Container';

import blogs from './backend/pages/blogs';
import admin from './backend/pages/admin';
import mobileApi from './backend/pages/mobile/api';
import mobileAuth from './backend/pages/mobile/auth';
import activities from './backend/pages/activities';
import trajectories from './backend/pages/trajectories';
import travels from './backend/pages/travels';
import photos from './backend/pages/photos';
import users from './backend/pages/users';
import { BlogService } from './backend/service/BlogService';
import { escapeHtml, serializeInitialData, toExcerpt } from './backend/util/html';
import { BLOG_TAGS } from './shared/types/blog';
import type { BlogDetails, BlogNotFoundReason, BlogResponse } from './shared/types/blog';

type Bindings = {
  ASSETS: {
    fetch: typeof fetch;
  };
  API_URL: string;
  BLOG_BUCKET: R2Bucket;
  DSN: string;
  ENVIRONMENT: string;
};

const SITE_NAME = "nawa's blog";

const isProduction = (env: Bindings) => env.ENVIRONMENT === 'production';

const renderBlogPage = (opts: {
  bodyHtml: string;
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  initialDataScript: string;
  indexable: boolean;
}) => `
      <html lang="ja">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>${escapeHtml(opts.title)}</title>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet" />
          <meta name="description" content="${escapeHtml(opts.description)}" />
          <link rel="canonical" href="${escapeHtml(opts.canonicalUrl)}" />
          ${opts.indexable ? '' : '<meta name="robots" content="noindex, nofollow" />'}
          <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
          <meta property="og:type" content="${opts.ogType}" />
          <meta property="og:title" content="${escapeHtml(opts.title)}" />
          <meta property="og:description" content="${escapeHtml(opts.description)}" />
          <meta property="og:url" content="${escapeHtml(opts.canonicalUrl)}" />
          <meta name="twitter:card" content="summary" />
        </head>
        <body>
          <div id="root">
            ${opts.bodyHtml}
          </div>
          ${opts.initialDataScript}
          <script type="module" src="/assets/blogClient.js"></script>
        </body>
      </html>
      `;

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', async (c, next) => {
  await next();
  if (!isProduction(c.env)) {
    const res = new Response(c.res.body, c.res);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    c.res = res;
  }
});

app.get('/assets/*', (c) => {
  return c.env.ASSETS.fetch(c.req.raw);
});

app.get('/robots.txt', (c) => {
  if (!isProduction(c.env)) {
    return c.text('User-agent: *\nDisallow: /\n');
  }
  const origin = new URL(c.req.url).origin;
  return c.text(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get('/sitemap.xml', async (c) => {
  if (!isProduction(c.env)) {
    c.header('Content-Type', 'application/xml');
    return c.body('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n');
  }
  const origin = new URL(c.req.url).origin;
  const publishedBlogs: BlogResponse[] = await BlogService.getBlogs(c.env.API_URL, 'PUBLISHED').catch(() => []);

  const urls: { loc: string; lastmod?: string }[] = [
    { loc: `${origin}/` },
    { loc: `${origin}/blogs` },
    ...publishedBlogs.map((blog) => ({
      loc: `${origin}/blogs/${blog.id}`,
      lastmod: blog.published_at ?? undefined,
    })),
  ];

  const urlEntries = urls
    .map((entry) => `  <url>\n    <loc>${escapeHtml(entry.loc)}</loc>${entry.lastmod ? `\n    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>` : ''}\n  </url>`)
    .join('\n');

  c.header('Content-Type', 'application/xml');
  return c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`);
});

app.get('/blogs', async (c) => {
  const origin = new URL(c.req.url).origin;
  // Seed the list for the tag in the URL so SSR markup and hydration agree.
  const queryTag = c.req.query('tag');
  const tag = (BLOG_TAGS as readonly string[]).includes(queryTag ?? '') ? queryTag : undefined;
  const publishedBlogs: BlogResponse[] = await BlogService.getBlogs(c.env.API_URL, 'PUBLISHED', tag).catch(() => []);

  const htmlContent = renderToString(
    <StaticRouter location={tag ? `${c.req.path}?tag=${encodeURIComponent(tag)}` : c.req.path}>
      <BlogTopContainer initialBlogs={publishedBlogs} />
    </StaticRouter>);

  return c.html(renderBlogPage({
    bodyHtml: htmlContent,
    title: `ブログ一覧 | ${SITE_NAME}`,
    description: "nawaのブログ記事一覧です。技術、旅行、日記などについて書いています。",
    canonicalUrl: `${origin}/blogs`,
    ogType: 'website',
    initialDataScript: `<script>window.__BLOG_LIST_INITIAL_DATA__ = ${serializeInitialData(publishedBlogs)};</script>`,
    indexable: isProduction(c.env),
  }));
})

app.get('/blogs/:id', async (c) => {
  const origin = new URL(c.req.url).origin;
  const id = c.req.param('id');
  const blog: BlogDetails | null = await BlogService.getBlogWithContent(c.env.API_URL, c.env.BLOG_BUCKET, id).catch(() => null);

  if (!blog || blog.status !== 'PUBLISHED') {
    const reason: BlogNotFoundReason = !blog ? 'missing' : 'unpublished';
    const htmlContent = renderToString(
      <StaticRouter location={c.req.path}>
        <BlogContainer notFoundReason={reason} />
      </StaticRouter>);

    return c.html(renderBlogPage({
      bodyHtml: htmlContent,
      title: reason === 'missing' ? `記事が見つかりません | ${SITE_NAME}` : `この記事は公開されていません | ${SITE_NAME}`,
      description: reason === 'missing' ? "指定された記事は見つかりませんでした。" : "この記事は公開されていません。",
      canonicalUrl: `${origin}/blogs/${id}`,
      ogType: 'article',
      initialDataScript: '',
      indexable: false,
    }), 404);
  }

  const htmlContent = renderToString(
    <StaticRouter location={c.req.path}>
      <BlogContainer initialBlog={blog} />
    </StaticRouter>);

  return c.html(renderBlogPage({
    bodyHtml: htmlContent,
    title: `${blog.title} | ${SITE_NAME}`,
    description: toExcerpt(blog.content_html),
    canonicalUrl: `${origin}/blogs/${id}`,
    ogType: 'article',
    initialDataScript: `<script>window.__BLOG_INITIAL_DATA__ = ${serializeInitialData(blog)};</script>`,
    indexable: isProduction(c.env),
  }));
})

app.route('/api/blogs', blogs);
app.route('/api/activities', activities);
app.route('/api/trajectories', trajectories);
app.route('/api/travels', travels);
app.route('/api/photos', photos);
app.route('/api/users', users);
app.route('/api/admin', admin);
// Android app BFF: sign-in goes through Access (/admin/* is protected), the API
// takes the app's session token. See backend/mobile/mobileSession.ts.
app.route('/admin/mobile/auth', mobileAuth);
app.route('/api/mobile', mobileApi);

app.get('*', (c) => {
  const url = new URL('/', c.req.url);
  return c.env.ASSETS.fetch(new Request(url.toString()));
});

const appWithSentry = Sentry.withSentry(
  (env: Bindings) => ({
    dsn: env.DSN,
    tracesSampleRate: 1.0,
  }),
  app
);

export default appWithSentry;

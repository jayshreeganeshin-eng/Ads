import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BLOG_METADATA,
  BUILTIN_BLOG_POSTS,
  buildBloggerAtomXml,
  buildRssXml,
  mergeBlogPosts,
  renderBlogPostBloggerHtml,
  renderBlogPostMarkdown
} from '../shared/blogData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'blogposts');

const posts = mergeBlogPosts([], BUILTIN_BLOG_POSTS, { includeDrafts: false });
const siteOrigin = BLOG_METADATA.fallbackOrigin;
const syndicationDomain = BLOG_METADATA.brandName;

fs.mkdirSync(outDir, { recursive: true });

for (const post of posts) {
  fs.writeFileSync(
    path.join(outDir, `${post.slug}.md`),
    renderBlogPostMarkdown(post, { siteOrigin, syndicationDomain }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(outDir, `${post.slug}-blogger.html`),
    renderBlogPostBloggerHtml(post, { siteOrigin, syndicationDomain }),
    'utf8'
  );
}

fs.writeFileSync(
  path.join(outDir, 'adsweb-blogger-export.xml'),
  buildBloggerAtomXml(posts, { siteOrigin, syndicationDomain }),
  'utf8'
);

fs.writeFileSync(
  path.join(outDir, 'rss.xml'),
  buildRssXml(posts, {
    siteOrigin,
    blogTitle: `${syndicationDomain} — ads Blog`
  }),
  'utf8'
);

const readme = `# Blogposts Package (${syndicationDomain})

Generated directly from [shared/blogData.js](../shared/blogData.js) using \`node scripts/export-blogposts.mjs\`.

## Live Endpoints on https://adsweb.cloud.run
- Blog index: \`https://adsweb.cloud.run/blog\`
- Individual posts: \`https://adsweb.cloud.run/blog/<slug>\`
- RSS 2.0 feed: \`https://adsweb.cloud.run/rss.xml\`
- JSON API: \`https://adsweb.cloud.run/api/public/blog.json\`
- Live Blogger Atom XML export: \`https://adsweb.cloud.run/api/public/blogger-export.xml?download=1\`

## Import Into Blogger / Blogspot (\`adsweb.blogspot.com\` or Custom Domain \`${syndicationDomain}\`)
1. Download or use \`blogposts/adsweb-blogger-export.xml\`.
2. In Blogger Dashboard → **Settings** → **Manage blog** → **Import content**, upload \`adsweb-blogger-export.xml\`.
3. Or open any \`*-blogger.html\` file below and paste its contents directly into Blogger's **HTML View** editor.
4. To use a custom domain (such as \`${syndicationDomain}\`), configure CNAME/DNS in your domain registrar and Blogger **Settings → Publishing → Custom domain**.

## Included Posts (${posts.length})
${posts.map((p, i) => `${i + 1}. **${p.title}** (\`${p.slug}\`, ${p.readMinutes} min read) — [Markdown](${p.slug}.md) · [Blogger HTML](${p.slug}-blogger.html)`).join('\n')}
`;

fs.writeFileSync(path.join(outDir, 'README.md'), readme, 'utf8');
console.log(`Exported ${posts.length} blog posts + Blogger XML + RSS to blogposts/`);

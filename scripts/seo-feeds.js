"use strict";

/**
 * 零依赖自动生成 sitemap.xml 与 atom.xml（RSS 订阅源），并注入 Atom <link> 标签
 */
function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIsoDate(val) {
  if (!val) return new Date().toISOString();
  if (typeof val.toISOString === "function") return val.toISOString();
  return new Date(val).toISOString();
}

function fullUrl(siteUrl, relPath) {
  const base = String(siteUrl || "").replace(/\/+$/, "");
  const clean = String(relPath || "").replace(/^\/+/, "");
  return `${base}/${clean}`;
}

hexo.extend.generator.register("seo_sitemap", function (locals) {
  const siteUrl = String(hexo.config.url || "https://ethereal.ac.cn").replace(/\/+$/, "");
  const urls = [];

  // 首页
  urls.push({
    loc: `${siteUrl}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: "1.0"
  });

  // 所有已发布文章
  locals.posts
    .sort("-date")
    .forEach((post) => {
      urls.push({
        loc: encodeURI(fullUrl(siteUrl, post.path)),
        lastmod: toIsoDate(post.updated || post.date),
        changefreq: "monthly",
        priority: "0.8"
      });
    });

  // 独立页面（排除 404）
  locals.pages.forEach((page) => {
    if (!page.path || page.path.includes("404")) return;
    urls.push({
      loc: encodeURI(fullUrl(siteUrl, page.path)),
      lastmod: toIsoDate(page.updated || page.date),
      changefreq: "monthly",
      priority: "0.6"
    });
  });

  const body = urls
    .map(
      (u) =>
        `  <url>\n` +
        `    <loc>${escapeXml(u.loc)}</loc>\n` +
        `    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n` +
        `    <changefreq>${u.changefreq}</changefreq>\n` +
        `    <priority>${u.priority}</priority>\n` +
        `  </url>`
    )
    .join("\n");

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${body}\n` +
    `</urlset>\n`;

  return {
    path: "sitemap.xml",
    data: xml
  };
});

hexo.extend.generator.register("seo_atom_feed", function (locals) {
  const siteUrl = String(hexo.config.url || "https://ethereal.ac.cn").replace(/\/+$/, "");
  const title = hexo.config.title || "Ethereal";
  const subtitle = hexo.config.subtitle || hexo.config.description || "";
  const author = hexo.config.author || "Ethereal";
  const posts = locals.posts.sort("-date").limit(20).toArray();
  const updated = posts.length > 0 ? toIsoDate(posts[0].updated || posts[0].date) : new Date().toISOString();

  const entries = posts
    .map((post) => {
      const link = encodeURI(fullUrl(siteUrl, post.path));
      const summary = post.description || (post.excerpt ? String(post.excerpt).replace(/<[^>]+>/g, "").slice(0, 200) : "");
      return (
        `  <entry>\n` +
        `    <title>${escapeXml(post.title)}</title>\n` +
        `    <link href="${escapeXml(link)}"/>\n` +
        `    <id>${escapeXml(link)}</id>\n` +
        `    <published>${escapeXml(toIsoDate(post.date))}</published>\n` +
        `    <updated>${escapeXml(toIsoDate(post.updated || post.date))}</updated>\n` +
        `    <summary type="text">${escapeXml(summary)}</summary>\n` +
        `  </entry>`
      );
    })
    .join("\n");

  const xml =
    `<?xml version="1.0" encoding="utf-8"?>\n` +
    `<feed xmlns="http://www.w3.org/2005/Atom">\n` +
    `  <title>${escapeXml(title)}</title>\n` +
    (subtitle ? `  <subtitle>${escapeXml(subtitle)}</subtitle>\n` : "") +
    `  <link href="${escapeXml(siteUrl)}/atom.xml" rel="self"/>\n` +
    `  <link href="${escapeXml(siteUrl)}/"/>\n` +
    `  <updated>${escapeXml(updated)}</updated>\n` +
    `  <id>${escapeXml(siteUrl)}/</id>\n` +
    `  <author><name>${escapeXml(author)}</name></author>\n` +
    `${entries}\n` +
    `</feed>\n`;

  return {
    path: "atom.xml",
    data: xml
  };
});

hexo.extend.filter.register("after_render:html", function (html) {
  const feedLink = `<link rel="alternate" type="application/atom+xml" title="${escapeXml(
    hexo.config.title || "Ethereal"
  )}" href="/atom.xml">`;
  if (!html.includes('href="/atom.xml"') && html.includes("</head>")) {
    return html.replace("</head>", `${feedLink}</head>`);
  }
  return html;
});

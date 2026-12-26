"use strict";

/**
 * Hexo 缤纷云（Bitiful）静态资源加速插件
 * - 本地预览（hexo server）自动跳过，避免影响调试
 * - 通过 _config.yml 中 bitiful_cdn.enable 一键开关，随时可无损回退到本地资源
 */
hexo.extend.filter.register("after_render:html", function (html) {
  const cfg = hexo.config.bitiful_cdn;
  if (!cfg || !cfg.enable || !cfg.origin) return html;

  const cmd = hexo.env && hexo.env.cmd;
  if (cmd === "server" || cmd === "s") return html;

  const origin = String(cfg.origin).replace(/\/+$/, "");
  const paths = Array.isArray(cfg.paths) && cfg.paths.length > 0 ? cfg.paths : ["/img/"];
  const prefixPattern = paths
    .map((p) => String(p).replace(/^\/+|\/+$/g, ""))
    .filter(Boolean)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");

  if (!prefixPattern) return html;

  // 1. 注入 preconnect，提前完成 DNS + TLS 握手
  const preconnectTag = `<link rel="preconnect" href="${origin}" crossorigin>`;
  if (!html.includes(preconnectTag) && html.includes("</head>")) {
    html = html.replace("</head>", `${preconnectTag}</head>`);
  }

  // 2. 重写 HTML 属性中的站内静态资源路径（src / data-lazy-src / data-src / href）
  const attrRegex = new RegExp(
    `(\\b(?:src|data-lazy-src|data-src|href)\\s*=\\s*["'])(/(?:${prefixPattern})/[^"'<>\\s]+)(["'])`,
    "gi"
  );
  html = html.replace(attrRegex, (_, pre, urlPath, quote) => `${pre}${origin}${urlPath}${quote}`);

  // 3. 重写内联样式中的 url(/img/...)（如 #web_bg 背景图）
  const cssUrlRegex = new RegExp(
    `(url\\(\\s*["']?)(/(?:${prefixPattern})/[^)"'\\s]+)(["']?\\s*\\))`,
    "gi"
  );
  html = html.replace(cssUrlRegex, (_, pre, urlPath, post) => `${pre}${origin}${urlPath}${post}`);

  return html;
});

hexo.extend.filter.register("after_render:css", function (css) {
  const cfg = hexo.config.bitiful_cdn;
  if (!cfg || !cfg.enable || !cfg.origin) return css;

  const cmd = hexo.env && hexo.env.cmd;
  if (cmd === "server" || cmd === "s") return css;

  const origin = String(cfg.origin).replace(/\/+$/, "");
  const paths = Array.isArray(cfg.paths) && cfg.paths.length > 0 ? cfg.paths : ["/img/"];
  const prefixPattern = paths
    .map((p) => String(p).replace(/^\/+|\/+$/g, ""))
    .filter(Boolean)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");

  if (!prefixPattern) return css;

  const cssUrlRegex = new RegExp(
    `(url\\(\\s*["']?)(/(?:${prefixPattern})/[^)"'\\s]+)(["']?\\s*\\))`,
    "gi"
  );
  return css.replace(cssUrlRegex, (_, pre, urlPath, post) => `${pre}${origin}${urlPath}${post}`);
});

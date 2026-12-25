---
title: Twikoo 升级 2.0 并接入 Cloudflare Turnstile 人机验证防垃圾评论
date: 2026-12-24 23:41:46
top_img: transparent
cover: /img/posts/20261224235149774-bbfb091f.webp
description: 记录 Hexo Butterfly 博客把 Twikoo 评论系统升级到 2.0.20，并接入 Cloudflare Turnstile 人机验证拦截垃圾广告和英文机器人评论的完整过程。
copyright_info: 此文章版权归Ethereal所有，如有转载，请注明来自原作者
tags:
  - Hexo
  - Butterfly
  - Twikoo
categories:
  - 技术
  - Hexo
  - Butterfly
  - Twikoo
---

## 前言

最近检查博客评论区的时候，发现冒出来一堆莫名其妙的垃圾评论——要么是挂外链打广告的，要么是一大段英文乱刷。这些基本都是自动化群发机器人直接扫接口发过来的，光靠手动删治标不治本。

趁着这次顺手优化网站，干脆把 **Twikoo 评论系统升到了最新的 2.0.20**，并给它接上了 **Cloudflare Turnstile 人机验证**。整个过程比想象中顺滑很多，记录一下步骤，方便以后回看。

## 为什么选 Cloudflare Turnstile？

- **免费够用**：Cloudflare 免费套餐直接就能用，个人博客完全无压力。
- **体验无感**：托管模式（Managed）下，正常访客基本不用点烦人的九宫格图片，后台自动通过；只有可疑的脚本请求才会被拦下。
- **Twikoo 原生支持**：不用自己改前端代码，直接在管理后台填上两个 Key 就生效。

---

## 一、先升级 Twikoo（后端 + 前端）

如果你的 Twikoo 版本比较老，建议先把前后端都升到最新稳定版，避免后台里找不到 Turnstile 配置项或出现兼容性问题。

> **升级前提醒**：如果是从 `1.6.x` 跨大版本升级到 `2.x`，建议先点评论区右上角齿轮 ⚙️ 登录后台，在 **导入导出 → 导出评论** 里备份一份 JSON 数据，有备无患。

### 1. 更新 Vercel 后端

1. 登录 [Vercel](https://vercel.com/) 控制台，进入自己的 **Twikoo** 项目。
2. 先点顶部 **Settings → General**，确认 **Node.js Version** 为 `20.x` 或更高（Twikoo 2.0 不再兼容旧版 Node 16）。
3. 切到 **Deployments**，找到最新一条部署记录，点击右侧的 **`⋯` → Redeploy**。
4. **取消勾选 `Use existing Build Cache`**（非常关键，不取消的话 Vercel 会复用旧缓存，不会重新拉取 `latest`），点击 **Redeploy**。
5. 等部署变成绿色 **Ready** 后，直接浏览器打开自己的 Twikoo 云函数地址，看到类似下面这样并且 `version` 变成 `2.0.20` 就成功了：

```json
{"code":100,"message":"Twikoo 云函数运行正常，请参考 https://twikoo.js.org/frontend.html 完成前端的配置","version":"2.0.20"}
```

*(如果重新部署后版本号没变，检查一下 GitHub 上对应 Twikoo 仓库的 `package.json`，确认 `"twikoo-vercel"` 写的是 `"latest"`，而不是写死的旧版本号。)*

### 2. 同步更新 Butterfly 前端版本

后端升完后，前端引入的 `twikoo.all.min.js` 版本也要和后端对齐。

打开 `themes/butterfly/plugins.yml`，找到 `twikoo` 这一段，把 `version` 改成和后端一致的版本号：

```yaml
twikoo:
  name: twikoo
  file: dist/twikoo.all.min.js
  version: 2.0.20
```

然后重新生成并部署博客：

```powershell
npm run clean
npm run build
npm run deploy
```

---

## 二、创建 Cloudflare Turnstile 小组件

1. 登录 [Cloudflare 控制台](https://dash.cloudflare.com/)，在左侧菜单找到 **Turnstile**，点击 **Add Widget（添加小组件）**。
2. 随便填一个小组件名称（比如 `blog-twikoo`）。
3. 在 **Hostname（主机名）** 里把博客域名加进去：
   - 你的主域名（例如 `ethereal.ac.cn`）
   - 带 `www` 的域名（例如 `www.ethereal.ac.cn`）
   - 如果需要本地预览测试，也可以顺手加上 `localhost`
4. **Widget Mode（小组件模式）** 选择 **Managed（托管）**。
5. 点击创建后，页面会给出两个密钥，先复制下来备用：
   - **Site Key（站点密钥）**
   - **Secret Key（密钥）**

> **注意**：`Secret Key` 属于私密凭据，只填在 Twikoo 后台即可，千万不要写进 GitHub 仓库或公开截图里。

---

## 三、在 Twikoo 后台开启人机验证

1. 打开博客任意一篇文章，拉到评论区，点击右上角的 **齿轮图标 ⚙️** 登录管理员后台。
2. 依次进入：**配置管理 → 反垃圾**。
3. 找到下面两项，填入刚才从 Cloudflare 复制的密钥并保存：
   - **`TURNSTILE_SITE_KEY`**：填入 Site Key
   - **`TURNSTILE_SECRET_KEY`**：填入 Secret Key

保存后不需要重新部署网站，刷新页面（建议用无痕窗口测试），看到评论提交前出现了 Cloudflare 验证状态，就说明已经生效了。

---

## 四、其他顺手可以加的反垃圾措施

上了 Turnstile 之后，绝大多数群发机器人就已经被挡在门外了。如果想更稳一点，Twikoo 后台的 **反垃圾** 里还可以配合开启：

- **限制频率（`LIMIT_PER_MINUTE`）**：比如限制单 IP 每分钟最多发 2～3 条，防止恶意刷屏。
- **违禁词过滤（`FORBIDDEN_WORDS`）**：把最近高频出现的广告词、黑产域名关键词用逗号隔开填进去。
- **Akismet 检测**：去 [Akismet](https://akismet.com/) 申请一个免费的个人 API Key 填上，对英文垃圾广告识别率很高。
- **先审后发**：如果博客平时评论量不算大，也可以直接开启人工审核，配合邮件或推送通知，通过后才在前台展示。

至于之前已经漏进来的垃圾评论，直接在 Twikoo 后台的 **评论管理** 里按关键词搜出来批量删掉即可。

## 总结

好久没回来了，ai发展太快了，我这次优化都是用接入ai来优化的，现在后端和前端统一到了 Twikoo `2.0.20`，加上 Cloudflare Turnstile 兜底，能把大多数机器人拦在外面。

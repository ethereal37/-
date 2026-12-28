---
title: 关于站长本人
date: 2025-01-04 21:47:48
type: "about"
---
<div class="about-arch" aria-label="技术栈与架构">
  <div class="about-arch-header">
    <div class="about-arch-eyebrow">ARCHITECTURE &amp; TECH STACK</div>
    <h2 class="about-arch-title">技术栈 &amp; 架构</h2>
    <p class="about-arch-desc">以轻量化、高可用与通透视觉为目标，采用双线部署与本地化资源压缩构建的静态博客架构。</p>
  </div>
  <div class="about-arch-metrics">
    <div class="about-arch-metric">
      <span class="metric-label">全站图片 WebP 压缩</span>
      <span class="metric-value">47.76 MB <span class="metric-arrow">→</span> 6.7 MB</span>
      <span class="metric-badge">体积缩减 86%</span>
    </div>
    <div class="about-arch-metric">
      <span class="metric-label">背景图轻量化</span>
      <span class="metric-value">752 KB <span class="metric-arrow">→</span> 80.2 KB</span>
      <span class="metric-badge">体积缩减 89%</span>
    </div>
    <div class="about-arch-metric">
      <span class="metric-label">高可用三线部署</span>
      <span class="metric-value">Vercel + EO + CF</span>
      <span class="metric-badge">HTTP/3 实时测速</span>
    </div>
    <div class="about-arch-metric">
      <span class="metric-label">评论防刷体系</span>
      <span class="metric-value">Twikoo 2.0.20</span>
      <span class="metric-badge">Turnstile 无感验证</span>
    </div>
  </div>
  <div class="about-arch-layers">
    <section class="arch-layer-card">
      <div class="arch-layer-head">
        <span class="arch-layer-index">L1</span>
        <div class="arch-layer-titles">
          <h3 class="arch-layer-name">应用与主题层</h3>
          <span class="arch-layer-sub">Framework &amp; UI System</span>
        </div>
        <span class="arch-layer-tag">静态生成</span>
      </div>
      <div class="arch-layer-body">
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">Hexo 7.3</span>
          <span class="arch-item-text">纯静态构建引擎，Markdown 写作，零后端运行时负担</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">Butterfly</span>
          <span class="arch-item-text">深度定制芙宁娜水蓝毛玻璃风格，完整适配浅/暗双色与 Pjax 无刷新切换</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill">自研侧栏卡片</span>
          <span class="arch-item-text">苹果风日历（复用站内 lunar.js 农历）、春节倒计时与线路实时测速公告栏</span>
        </div>
      </div>
    </section>
    <section class="arch-layer-card">
      <div class="arch-layer-head">
        <span class="arch-layer-index">L2</span>
        <div class="arch-layer-titles">
          <h3 class="arch-layer-name">三线部署与分发层</h3>
          <span class="arch-layer-sub">Deployment, DNS &amp; CDN</span>
        </div>
        <span class="arch-layer-tag">全球加速</span>
      </div>
      <div class="arch-layer-body">
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">Vercel + EdgeOne + CF Pages</span>
          <span class="arch-item-text">主线路 <code>ethereal.ac.cn</code>（Vercel）、亚太线路 <code>eo.ethereal.ac.cn</code>（EdgeOne）与 <code>cf.ethereal.ac.cn</code>（Cloudflare HTTP/3）三线并存</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">EdgeOne 图床分发 + SW 缓存</span>
          <span class="arch-item-text">全站 <code>/img</code> 自动指向 <code>eo.ethereal.ac.cn</code> 边缘节点，配合轻量 Service Worker 实现缓存瞬开与双线容灾回退</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill">Cloudflare DNS</span>
          <span class="arch-item-text">统一域名解析与安全托管，灵活管理主备线路与子域服务</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill">npmmirror CDN</span>
          <span class="arch-item-text">第三方静态依赖自定义指向 <code>registry.npmmirror.com</code>，并配置 <code>preconnect</code> 与 Vercel 静态资源长缓存</span>
        </div>
      </div>
    </section>
    <section class="arch-layer-card">
      <div class="arch-layer-head">
        <span class="arch-layer-index">L3</span>
        <div class="arch-layer-titles">
          <h3 class="arch-layer-name">性能与轻量化瘦身层</h3>
          <span class="arch-layer-sub">Assets Optimization &amp; Slimming</span>
        </div>
        <span class="arch-layer-tag">极致瘦身</span>
      </div>
      <div class="arch-layer-body">
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">全站图片本地化 WebP</span>
          <span class="arch-item-text">告别不稳定外链图床，批量转码压缩 <strong>47.76 MB → 6.7 MB</strong>，大幅提速</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill">背景图压缩</span>
          <span class="arch-item-text">全站芙宁娜背景图由 <strong>752 KB → 80.2 KB</strong>，兼顾清晰度与首屏响应速度</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill">重型插件清理</span>
          <span class="arch-item-text">移除 <strong>Vue2 / ElementUI / Live2D / 音乐插件</strong>，降低首屏脚本体积与内存占用</span>
        </div>
      </div>
    </section>
    <section class="arch-layer-card">
      <div class="arch-layer-head">
        <span class="arch-layer-index">L4</span>
        <div class="arch-layer-titles">
          <h3 class="arch-layer-name">评论与安全交互层</h3>
          <span class="arch-layer-sub">Comments &amp; Bot Protection</span>
        </div>
        <span class="arch-layer-tag">安全防护</span>
      </div>
      <div class="arch-layer-body">
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">Twikoo 2.0.20</span>
          <span class="arch-item-text">独立部署于 Vercel 云函数的评论服务，集成访客统计与邮件通知</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">Cloudflare Turnstile</span>
          <span class="arch-item-text">托管式无感人机验证，自动拦截垃圾广告与机器人自动化刷评</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill">体验增强</span>
          <span class="arch-item-text">本地搜索、Fancybox 灯箱、Vanilla Lazyload 懒加载与纯 CSS 页脚徽章</span>
        </div>
      </div>
    </section>
    <section class="arch-layer-card">
      <div class="arch-layer-head">
        <span class="arch-layer-index">L5</span>
        <div class="arch-layer-titles">
          <h3 class="arch-layer-name">AI 协作致谢</h3>
          <span class="arch-layer-sub">AI Co-Creation &amp; Special Thanks</span>
        </div>
        <span class="arch-layer-tag">特别鸣谢</span>
      </div>
      <div class="arch-layer-body">
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">GPT-6</span>
          <span class="arch-item-text">感谢在博客架构设计、问题排查与前端美化中的强力辅助与灵感支持</span>
        </div>
        <div class="arch-stack-item">
          <span class="arch-pill is-primary">Gemini Neon</span>
          <span class="arch-item-text">感谢在侧边栏组件开发、全站性能瘦身、三线部署加速与 SEO/SW 优化中的全程协助</span>
        </div>
      </div>
    </section>
  </div>
</div>

## 关于本人👻
欸！(好...好难为情)  
详细信息(还是要点隐私的):
* 昵称: Ethereal
* 生日: 20xx.4.23  
* 身份: 在校学生  
* 地点: 南方某城市  
* 邮箱: 3268000457@qq.com  
* 擅长: 吃喝玩乐,会一点Python,Steam,二次元...(目前还在挖掘中,别急)  
* 专业: 云计算应用与技术(说实话没有一点方向)
* 一到寒暑假就会消失的人
* 不喜欢、不关注娱乐圈
* 不擅长社交？
* 是个菜鸡
* 有点懒
## 未来の想法
- 网站呢,也不是短短几天就搞好的,有些功能还没完善,官方文档还没细致看完,后期打算把音乐模块和电影模块去掉。  
- 希望自己能继续保持对网站的热爱💻  
- 再多学会一种编程语言🥸  
- 多运动,毕竟站长这代人没吃上时代的红利就只能把身体搞好啦🤣
## 挖的坑...
* 手动忘记...

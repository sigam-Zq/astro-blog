# 博客优化方向

> 面向"开发者个人博客 / 站点"的功能与 UI 优化建议。当前技术栈:Astro + Preact + TinaCMS + Tailwind + Fuse.js + Mermaid + OG 图 + RSS/Sitemap + 日记模块 + Go 后端。

## 一、功能:服务于开发者

### 内容与阅读体验
1. **代码块增强**:Shiki 双主题(随站点亮/暗切换)、行高亮、文件名标题、diff、行号、一键复制。✅ 已实施,见下文。
2. **文章目录 TOC**:桌面侧栏 + 移动端抽屉,滚动高亮。✅ 已有,本次增强。
3. **系列文章(Series)**:frontmatter 加 `series`,文末显示系列导航。
4. **相关文章推荐**:基于标签或 Fuse 相似度。
5. **MDX 自定义组件**:`<Callout>`、`<Tabs>`、StackBlitz、GitHub 仓库卡片。
6. **全局搜索 `Cmd+K`**:Pagefind 静态全文搜索。

### 开发者展示
7. **`/projects`**:构建时通过 GitHub API 拉 star、语言、更新时间。
8. **`/uses`、`/now`**:设备、工具链、近况。
9. **`/til`**:短篇"今日所学",降低写作门槛。
10. **GitHub 贡献热力图**。
11. **双向链接 / 数字花园**:`[[wiki-link]]` 与反向链接。

### 互动与运营
12. **评论**:Giscus。
13. **阅读量、点赞**:复用 Go `service`,或 Umami/Plausible。
14. **订阅**:JSON Feed、邮件订阅。
15. **i18n**:中英双语。

### 工程化
16. **CI 质量门禁**:Lighthouse CI、链接检查、cspell、markdown lint。
17. **`npm run new` 模板化**:文章、TIL、系列模板。
18. **PWA 离线阅读**。
19. **文章修改历史**:基于 git log。

## 二、UI 美化
1. **设计系统**:统一 token(色彩、间距、圆角、阴影),亮/暗/跟随系统。
2. **首页 Hero**:自我介绍、技术栈、精选文章与项目。
3. **文章卡片**:封面、标签色块、hover 动效、列表/网格切换。
4. **排版**:中文行高、中英文间距(pangu)、可变字体。
5. **微交互**:View Transitions、滚动淡入、BackToTop 进度环。
6. **背景氛围**:网格/噪点/渐变光斑,毛玻璃导航。
7. **图片体验**:懒加载、blur-up、点击放大(已有 lightbox)。
8. **日记模块**:时间轴、心情图标。
9. **移动端**:底部 Tab(已有)、抽屉式目录(已有)。
10. **细节**:`::selection`、滚动条、焦点环、打印样式、终端风 404。

## 三、优先级
- **小投入大收益**:代码块增强、TOC、Giscus、Pagefind、暗色模式打磨。
- **有特色**:`/projects`、`/uses`、`/til`、系列文章。
- **长期**:i18n、双向链接、PWA。

## 四、本次实施:代码块 / TOC / 暗色模式

### 代码块
- `astro.config.mjs` 使用 Shiki 双主题 `github-light` / `github-dark`,`defaultColor: false`,由 CSS 变量按 `[data-theme]` 切换,不再出现"亮色模式下黑色代码块"。
- 支持的 meta 与注释语法(见 [代码块写法](#代码块写法))。
- 前端脚本:语言标签、文件名标题、复制、折行切换。

### 代码块写法

````md
```ts title="src/index.ts" {2,4-5} showLineNumbers
const a = 1;
const b = 2; // [!code highlight]
const c = 3; // [!code ++]
const d = 4; // [!code --]
```
````

- `title="..."`:文件名标题
- `{1,3-5}`:高亮行
- `showLineNumbers`:显示行号
- `// [!code ++]` / `// [!code --]`:diff;`// [!code highlight]`:高亮;`// [!code focus]`:聚焦

### TOC
- 当前章节高亮改为"最后一个越过阈值的标题",向上滚动也准确。
- 目录增加阅读进度指示、当前项自动滚入可视区。
- 暗色下激活项使用 accent 软底色,提升对比度。

### 暗色模式打磨
- 代码块、行高亮、diff、行号在暗色下使用独立色板。
- 暗色下降低图片亮度,滚动条、`color-scheme` 与表单元素同步。
- 主题切换时代码块背景平滑过渡。

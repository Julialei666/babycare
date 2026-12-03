# 初见 CHUJIAN

以家庭房间探索、亲子陪伴和育儿知识为主题的互动网站。使用 React、TypeScript、Vite 和 Three.js，包含客厅、玩具房、婴儿房、主卧、厨房和卫生间，以及对应的物品交互、宝宝动画、月龄推荐和照护演练。

本仓库包含部署所需的完整源码、模型和动画素材。2026-12-04 从当前运行的最新开发源码整理，包含新版左右翻身动画、独立道具运动、食材推荐和洗护流程更新。没有上传本机开发日志、登录信息、历史备份或用户浏览器内的宝宝资料。

## 本地运行

使用 Node.js 22：

```sh
npm ci
npm run dev
```

正式构建：

```sh
npm run build
```

输出目录为 `dist`。`npm test` 运行项目现有测试；部分历史测试需要浏览器或本机环境，独立运行时请核对测试用途。

## Cloudflare Pages

- Git 仓库：`Julialei666/babycare`
- 生产分支：`main`
- 项目根目录：仓库根目录
- 构建命令：`npm run build`
- 输出目录：`dist`
- Node.js：22

当前 Cloudflare Pages 项目使用直接上传模式，部署本机通过检查的 `dist`，未启用 GitHub 推送自动发布。线上地址：<https://chujian-babycare.pages.dev/>。

更新发布时，在自己的 Cloudflare 账号登录后运行：

```sh
npm ci
npm run build
npx wrangler pages deploy dist --project-name chujian-babycare --branch main
```

源码更新仍需提交到 GitHub。若今后需要自动发布，可通过 CI 调用同样的部署命令，并单独配置受限部署凭据；不要把登录令牌提交到仓库。所有模型位于 `public/models`，动画和图片位于 `public/illustrations` 等目录，随构建输出一起发布。单个静态资源均小于 Cloudflare Pages 的 25 MiB 限制。

首次打开会下载较多三维素材。Cloudflare 公网地址可供外部访问，但中国大陆的实际访问质量需用当地网络测试，不能视为大陆专线或可用性承诺。

## 数据与外部服务

宝宝档案、绘画和部分学习进度保存在当前浏览器的本地存储中，没有账号云同步。从本机网址改为线上域名时，浏览器不会自动迁移旧网址的数据。天气通过现有天气服务获取；获取失败时显示相应提示。

网站中的陪玩与照护内容用于学习和家庭陪伴，不替代个体化医疗建议。

## 素材

保留项目已有的模型、参考图和生成动画。没有为本仓库另行授予第三方素材再分发或商业使用许可，具体权利仍以原素材来源为准。

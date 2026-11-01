# portfolio_sailingLog · Sailing Log

ASCII 风格、以 ONE PIECE 和航海为灵感的个人网页。独立 Vue / TypeScript / Vite 项目。

仓库：[maze-mirror/portfolio_SailingLog](https://github.com/maze-mirror/portfolio_SailingLog)


demo: [click here](https://maze-mirror.github.io/portfolio_SailingLog/)

## 启动

使用 Node.js 22.18+（22 系列）或 24.12+，以及 pnpm 12.11.2。在本仓库根目录执行：

```sh
pnpm install --frozen-lockfile
pnpm dev --host 127.0.0.1 --port 5177
```

打开 `http://127.0.0.1:5177/`。正常页面使用浏览器原生滚动，`?debug=1` 可显示调试进度条。

```sh
pnpm type-check
pnpm test:unit --run
pnpm build
pnpm preview --host 127.0.0.1 --port 5177
```

构建输出为 `dist/`，本地默认使用相对资源路径。GitHub Actions 根据实际仓库名设置 Pages 子目录（当前 `/portfolio_SailingLog/`），链接与资源路径需要保持大小写一致。

## 目录

```text
src/
  SailingLog.vue    页面
  main.ts          启动入口
  components/      定位图标等组件
  scene/           动画、字符绘制、素材加载与参数
  styles/          页面和基础样式
  assets/          原始图片与字符采样数据
tests/             滚动、字符流、聚拢和循环测试
scripts/           离线素材生成工具
config/            TypeScript 检查配置
docs/
  QUALITY.md       验证记录
  DEVELOPMENT.md   迁移前开发说明
  reference/       参考录屏和原型存档
```

## 字符鱼与半透明圆形（2026-10-30）

介绍、潮汐之后进入低饱和蓝色场景（按预览反馈由 `#98B5CA` 提浅为 `#B9CFDE`），4 条大型字符鱼与少量远景鱼群缓慢游动。鱼体较初版扩大约 31%，提高三色组的饱和度与对比。前景暂设 6 个大小错落的白色半透明圆形，占位不代表最终内容或数量；尚无圆内文字、链接或点击行为。

- `src/scene/ocean/settings.ts`：背景、游速（`OCEAN_SPEED`）、鱼种/大小、每条鱼的三色组、圆形坐标/直径。颜色从用户插图像素采样，位置有注释；不随时间随机变色。
- `src/styles/character-ocean.css`：圆形白色透明度、柔化边缘与磨砂。按预览反馈移除硬描边，使用独立伪元素的 2.5–7 px 边缘模糊与 9 px 背景模糊体现景深，不模糊未来加入的正文。圆的位置固定以便后续阅读，鱼从后方经过。
- `src/scene/ocean/upstream/`：原项目的鱼形、摆尾和转向实现，以及仅字符的本地渲染适配；授权与来源见 `THIRD_PARTY_NOTICES.md`。无 CDN、运行时远程请求或新增依赖。
- `src/scene/tide.ts`：退潮时从浪缘下露出鱼群和蓝色背景，反向可回看；保留当前 1 秒介绍停留、潮汐时长及字符密度。仅更新本地源码，不推送或部署。

## 整站进度与开场字符细节（2026-10-30）

- `src/scene/journey-playback.ts` 是唯一场景进度控制：逻辑 0–1 为望远镜/海面/碎散/介绍，1–2 为潮汐/鱼群；原生滚动和调试滑块均覆盖完整 8200 px（5600 + 2600）。滑块位置表示滚动目标，旁边百分比表示当前画面实际进度。
- 快速正向滚动仍依次播放碎散、完整介绍和阅读停留，再进入潮汐。反向滚动时，潮汐完全退出前底层固定在介绍；随后才能回到碎散、海面与望远镜。改变方向立即改变追赶方向，不强制播完原方向。减弱动态效果时直接显示统一进度对应的状态。
- `scene.js` 保留唯一导航 ScrollTrigger 和推进循环；`tide.ts` 只按同一进度绘制 GSAP 时间轴，不再独立追赶滚动条。鱼群的持续游动和人物循环只控制环境动效，不控制场景顺序。
- 介绍停留仍在 `src/scene/tide-playback.ts` 的 `ABOUT_READ_SECONDS` 调整（当前 1 秒）；潮汐各段时间仍在 `tide.ts` 调整。原有用户背景、撞色鱼配色、人物布局和时长参数保留，以源码为准。
- `src/scene/intro-detail.ts` 计算开场海面和小岛的字符尺寸与行数：按屏幕宽度、相机放大率补偿，目标网格与潮汐相同（256 列目标、最小 6 CSS px 字格）。相机拉近时增加细节，而非放大字粒。实际绘制仍直接绘制字符，原始素材不变。

## 与 school-web 的关系

此项目可以单独克隆、安装、运行和更新，不依赖 school-web 的源码、依赖配置或临时预览环境。

school-web 的 `apps/portfolio-web` 仅保留指向本仓库的链接。本地原位置 `apps/portfolio-web/sailing_log` 作为独立 checkout 被 school-web 忽略；没有 Git 子模块或需要更新的父仓库提交指针。之后的主页改动在本仓库维护。

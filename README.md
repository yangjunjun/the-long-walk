# 孤行 · The Long Walk

[观看动画](https://yangjunjun.github.io/the-long-walk/) · [English](README.en.md)

白衣少女缓步穿过十个世界。从古殿的尘埃到冰川下的雪雾，镜头始终跟随她的脚步。

![古殿](public/scenes/temple.webp)

将鼠标移到画面底部，悬停在场景按钮上即可浏览缩略图。触屏设备可轻触底部。若浏览器限制自动播放，点击画面开启配乐和环境声。

| 按键 | 操作 |
| --- | --- |
| 空格 | 暂停或继续行走 |
| N | 下一个场景 |
| M | 开关声音 |
| F | 切换全屏 |
| 方向键、回车、Esc | 在场景面板中移动、选择、退出 |

## 本地运行

使用 Node.js 24 和 pnpm 12.4.2。执行 `pnpm install --frozen-lockfile` 后用 `pnpm run dev` 启动。执行 `pnpm run build` 进行类型检查并生成静态站点，使用 `pnpm run preview` 预览。

## 项目结构

V24 使用 TypeScript、Canvas 2D 和 Vite。`src/main.ts` 控制时间、镜头及场景过渡。`src/character` 绘制步态与衣裙，`src/scenes` 管理场景和动态效果，`src/audio` 根据场景权重混音，`src/ui` 管理选择器和样式。图片和音频均从 `public` 加载。

推送到 main 后，GitHub Actions 将构建并发布 dist 到 GitHub Pages。自行部署时，请将 Pages 的发布来源设为 GitHub Actions。

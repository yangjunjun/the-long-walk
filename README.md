# 孤行 · The Long Walk

[观看动画](https://yangjunjun.github.io/the-long-walk/) · [English](README.en.md)

## 开发核心思想

> **世界足够宏大，人物足够渺小，交互足够克制**

构图时保留远景与留白，让人物成为衡量世界尺度的参照。新增特效要让人看清她的脚步，新增控件要能在观看时隐去。

## 观看与操作

白衣少女缓步穿过十个世界。从古殿的尘埃到冰川下的雪雾，镜头始终跟随她的脚步。

![古殿](public/scenes/temple.webp)

将鼠标移到画面底部，悬停在场景按钮上即可浏览缩略图。触屏设备可轻触底部。若浏览器限制自动播放，点击画面开启配乐和环境声。

默认开启「无尽旅途」。每行走 4 分钟，画面和环境声用 8 秒过渡到下一幕，冰封之后回到古殿。暂停行走或切到后台会暂停计时，手动切换场景会重新计时。点击 ∞ 可以停留在当前场景。

浏览器在本地记住场景、行走速度、音量、声音开关和漫游模式。点击相机可保存当前画面的 PNG，长边最高 3840 像素，不含控件。

| 按键 | 操作 |
| --- | --- |
| 空格 | 暂停或继续行走 |
| J | 开关无尽旅途 |
| S | 保存无界面截图 |
| N | 下一个场景 |
| M | 开关声音 |
| F | 切换全屏 |
| 方向键、回车、Esc | 在场景面板中移动、选择、退出 |

## 本地运行

使用 Node.js 24 和 pnpm 12.4.2。执行 `pnpm install --frozen-lockfile` 后用 `pnpm run dev` 启动。执行 `pnpm run build` 进行类型检查并生成静态站点，使用 `pnpm run preview` 预览。

## 项目结构

项目使用 TypeScript、Canvas 2D 和 Vite。`src/main.ts` 控制时间、镜头及场景过渡。`src/character` 绘制步态与衣裙，`src/scenes` 管理场景和动态效果，`src/audio` 根据场景权重混音，`src/ui` 管理选择器和样式。图片和音频均从 `public` 加载。

推送到 main 后，GitHub Actions 将构建并发布 dist 到 GitHub Pages。自行部署时，请将 Pages 的发布来源设为 GitHub Actions。

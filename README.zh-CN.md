# 怪诞刺绣社

[English](README.md) · [项目源码](https://github.com/holynova/odd-stitches) · [在线图鉴](https://odd-stitches.xiaosang.cc/)

骷髅熨平融化的钟，幽灵把月亮晾在绳上。这里收录了 225 幅 AI 生成的刺绣章插画，每幅都有一个荒诞场景和一句英文绣字。节日系列 #176–225 收录 10 个节日，每个节日 5 幅。点选节日即可组内翻页、随机浏览或分享整组。

<img src="assets/screenshot.png" alt="手机双列图鉴，显示节日分类和圣诞节刺绣章" width="320">

<img src="assets/qr.png" alt="扫码打开怪诞刺绣社" width="144">

## 翻看图鉴

按编号、中文标题或英文绣字搜索。线上只展示方框作品，第 001 号的五张无框画风实验保存在仓库 archive 目录。左右滑动或按方向键翻页，轻点放大针脚，还能下载 PNG 。首页「分享图鉴」生成四宫格卡片，详情页「分享卡」使用当前作品。预览后可保存 PNG、复制链接或使用设备支持的系统分享。扫码直达图鉴或对应作品。收藏保留在当前浏览器。

## 本地运行

直接打开 `site/index.html`，或准备 Python 3，运行 `pnpm run preview`，访问 http://127.0.0.1:4329 。生成分享卡需要 HTTP，本地文件模式提供作品链接。

静态站自带 225 张高清 PNG。列表按需加载 320 或 544 像素 WebP，详情图解码后替换预览，点击下载才请求 PNG。生产站使用 Umami Cloud 统计访问。

准备 Python 3.9 以上版本和 cwebp，依次运行 `pnpm install --frozen-lockfile` 和 `pnpm run build`，校验原图指纹并补齐缺少的 WebP。只发布 `site/` 目录。随站附带 Fraunces 字体及其[许可证](site/font-license.txt)。

# 定制丝带流星 SVG 动态圣诞树 · 阿简

灵感参考开源项目 `krishnachoudhary1969/Merry-Christmas`（MIT License），使用**纯原生 HTML + SVG + Canvas 2D + Web Audio API** 重写为**零外部依赖单文件贺卡**：

- **零 CDN / 零外链资源**：不依赖外网 GSAP 或音频文件，手机、电脑、微信甚至断网双击都能秒开；
- **默认署名**：`阿简`；
- **实时圣诞倒计时**：平时显示“距圣诞节还有 X 天 HH:MM:SS”，12 月 24 日自动显示“平安夜 · 距圣诞节 HH:MM:SS”，12 月 25 日当天显示“就是今天 · 圣诞快乐！”，圣诞节后自动倒计时至次年圣诞节；
- **4 套配色主题**：香槟金（默认）、浪漫粉金、极光冰蓝、祖母绿红；
- **触控/点击互动**：轻点圣诞树区域即可绽放星星、爱心、雪花与光点粒子；
- **八音盒音乐**：Web Audio 实时合成轻柔《Jingle Bells》，点击底部“音乐”按钮开启/暂停。

## 使用方法

### 1. 直接打开

双击 `index.html`，或在手机上用 Safari / Chrome / Edge 打开即可体验。

### 2. 通过页面按钮定制

点击底部 **“定制”** 按钮，可以直接修改：

- 收件人（可选）
- 主标题与祝福语
- 署名（默认：`阿简`）
- 配色主题
- 是否显示圣诞倒计时

修改后支持：

- **应用并重播动画**：立即预览；
- **复制分享链接**：通过 URL 参数生成专属链接；
- **下载离线贺卡**：导出写好文案与配色的独立 HTML 文件，直接发给朋友双击打开。

### 3. 通过 URL 参数定制（部署到线上后可用）

| 参数 | 说明 | 示例 |
| --- | --- | --- |
| `to` | 收件人（可选） | `?to=小明` |
| `title` | 主标题 | `?title=Merry%20Christmas` |
| `msg` | 祝福语 | `?msg=愿星光落在你肩上` |
| `from` | 署名（默认 `阿简`） | `?from=阿简` |
| `theme` | 主题（`gold` / `pink` / `ice` / `emerald`） | `?theme=pink` |
| `countdown` | `0` 隐藏倒计时，其他值显示 | `?countdown=0` |

例如：`index.html?to=你&theme=pink&from=阿简`

## 运行自动化测试

需要安装 Node.js（使用内置 `node:test`，无需 `npm install`）：

```bash
node --test tests/smoke.test.mjs
```

## 部署到手机可直接点开的在线链接

可以将本目录下的 `index.html` 上传至任意静态托管平台（如 GitHub Pages、Vercel、Netlify 或 Cloudflare Pages），手机浏览器访问即可；在 Safari / Chrome 中点击“添加到主屏幕”还能作为全屏贺卡小应用打开。

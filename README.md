# 丝带流星 SVG 动态圣诞树

> **立即在线体验**：[https://vinca-hub.github.io/christmas-tree/](https://vinca-hub.github.io/christmas-tree/)

灵感参考开源项目 `krishnachoudhary1969/Merry-Christmas`（MIT License），使用**纯原生 HTML + SVG + Canvas 2D + 离线合成 WAV 八音盒**编写的**零外部依赖单文件圣诞贺卡**（约 78 KB，断网也能秒开）。

## 亮点功能

- **零 CDN / 零外链资源**：手机、电脑、甚至断网双击打开即播放；
- **丝带流星绘树 + 粒子烟花**：发光流星沿 3D 螺旋丝带攀升，树顶五角星绽放星芒、爱心与雪花，轻点屏幕任意位置可随时放烟花；
- **可自定义收件人与送信人**：默认留空不显示落款，支持页面内定制或 URL 参数定制；
- **实时圣诞倒计时**：平安夜自动显示“平安夜 · 距圣诞节 HH:MM:SS”，圣诞节当天显示“就是今天 · 圣诞快乐！”，平时与节后自动倒计时至次年圣诞节；
- **4 套配色主题一键切换**：香槟金（`gold`）、浪漫粉金（`pink`）、极光冰蓝（`ice`）、祖母绿红（`emerald`）；
- **舒缓《平安夜（Silent Night）》八音盒**：浏览器内存实时合成标准 WAV，走原生 `<audio>` 媒体通道播放，**iPhone 开了侧边静音键也能正常出声**。

## 30 秒上手：怎么发给朋友？

### 方式一：最稳妥（微信 / QQ 好友 100% 秒开）

> 国内网络直点 `github.io` 链接在微信里有时加载慢或打不开，**发离线 HTML 文件最稳**：

1. 打开 [https://vinca-hub.github.io/christmas-tree/](https://vinca-hub.github.io/christmas-tree/)（或直接双击本仓库的 `index.html`）；
2. 点击底部 **“定制”**，填写收件人、祝福语、送信人并选择主题；
3. 点击 **“下载离线贺卡”**，得到一个独立的 `.html` 文件；
4. 把这个文件发给微信 / QQ 好友，提示对方：**“点开文件后选『用浏览器打开』，轻点屏幕就能听《平安夜》八音盒”**。

### 方式二：发在线链接（改链接即可送不同的人）

点击底部 **“定制” → “复制分享链接”**，或直接修改下面链接里的参数发给对方：

| 参数 | 说明 | 默认值 |
| --- | --- | --- |
| `to` | 收件人（留空则隐藏） | 空 |
| `title` | 主标题 | `Merry Christmas` |
| `msg` | 祝福语 | `圣诞快乐 · 愿星光落在你肩上` |
| `from` | 送信人（留空则隐藏） | 空 |
| `theme` | 主题：`gold` / `pink` / `ice` / `emerald` | `gold` |
| `countdown` | 设为 `0` 隐藏倒计时 | 显示 |

可直接复制测试的示例：

- 浪漫粉金 + 收件人/送信人：`https://vinca-hub.github.io/christmas-tree/?to=小明&from=你的名字&theme=pink`
- 极光冰蓝 + 自定义祝福：`https://vinca-hub.github.io/christmas-tree/?to=你&theme=ice&msg=平安喜乐，万事顺意`

## 怎么部署成你自己的在线链接？

1. 点击本仓库右上角 **Fork** 到你的 GitHub 账号；
2. 进入你 Fork 后的仓库：**Settings → Pages → Build and deployment**；
3. **Source** 选 `Deploy from a branch`，分支选 `main` / `/ (root)`，点击 **Save**；
4. 等待约 1 分钟，即可获得专属链接 `https://你的用户名.github.io/christmas-tree/`。

*(提示：若需在国内微信内稳定免跳转打开，可绑定已备案域名至腾讯云 CloudBase / EdgeOne Pages 等国内静态托管服务。)*

## 常见问题（FAQ）

* **iPhone 打开没听到音乐怎么办？**
  1. 本项目已升级为原生 `<audio>` 媒体播放，支持穿透侧边静音键，请**确认媒体音量已调大**，并**轻点一下屏幕任意位置**以触发浏览器播放授权；
  2. 如果之前打开过旧页面，请刷新浏览器（或清除微信页面缓存）确认底部提示是否为 `轻点屏幕开启《平安夜》八音盒 ♪`；
  3. 确认底部按钮显示为 **`♪ 播放中`**（如果显示 `♪ 音乐`，再点一下即可）。
* **微信里打不开链接怎么办？**
  点击右上角 `···` → **“在浏览器打开”**（Safari / Chrome），或改用上面的“下载离线贺卡”发文件。

## 本地运行测试

需要安装 Node.js（使用内置 `node:test`，无需 `npm install`）：

```bash
node --test tests/smoke.test.mjs
```

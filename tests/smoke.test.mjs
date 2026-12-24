import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const htmlPath = path.join(rootDir, "index.html");
const readmePath = path.join(rootDir, "README.md");

const html = fs.readFileSync(htmlPath, "utf8");

function extractInlineScript(source) {
  const scripts = [...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const jsScript = scripts.find((m) => !/type\s*=\s*["']application\/json["']/i.test(m[1]));
  assert.ok(jsScript, "应存在主内联 JavaScript 脚本");
  return jsScript[2];
}

function loadApi() {
  const code = extractInlineScript(html);
  const context = vm.createContext({
    URLSearchParams,
    Date,
    Math,
    Object,
    Array,
    String,
    Number,
    Boolean,
    JSON,
    console
  });
  context.globalThis = context;
  const compiled = new vm.Script(code, { filename: "index.html:inline.js" });
  compiled.runInContext(context);
  assert.ok(context.__CHRISTMAS_TREE_API__, "应暴露纯函数测试接口");
  return context.__CHRISTMAS_TREE_API__;
}

test("核心文件存在且默认配置支持自定义送信人与倒计时", () => {
  assert.ok(fs.existsSync(htmlPath), "index.html 必须存在");
  assert.ok(fs.existsSync(readmePath), "README.md 必须存在");

  const cfgMatch = html.match(/<script\s+id="default-config"\s+type="application\/json">([\s\S]*?)<\/script>/i);
  assert.ok(cfgMatch, "应包含 default-config JSON 块");
  const cfg = JSON.parse(cfgMatch[1]);
  assert.equal(cfg.from, "");
  assert.equal(cfg.countdown, true);
  assert.equal(cfg.theme, "gold");

  const readme = fs.readFileSync(readmePath, "utf8");
  assert.equal(html.includes("阿简"), false, "index.html 不应再硬编码阿简");
  assert.equal(readme.includes("阿简"), false, "README.md 不应再硬编码阿简");
  assert.match(html, /送信人（可选，留空则不显示）/);
  assert.match(html, /greetingFromWrap\.hidden\s*=\s*!config\.from/);
  assert.match(readme, /https:\/\/vinca-hub\.github\.io\/christmas-tree\//, "README 应包含在线体验入口");
  assert.match(readme, /下载离线贺卡/, "README 应说明最稳的离线分享方式");
  assert.match(readme, /iPhone/, "README 应包含 iPhone 音频说明");
});

test("零外部网络依赖且包含移动端与无障碍适配", () => {
  // 不应引用外部 script/link/img/audio/source 资源
  const extAttrs = [...html.matchAll(/\b(?:src|href)\s*=\s*["']https?:\/\//gi)];
  assert.equal(extAttrs.length, 0, "不应包含外部 http(s) 资源引用");

  const extCssUrl = [...html.matchAll(/url\(\s*["']?https?:\/\//gi)];
  assert.equal(extCssUrl.length, 0, "CSS 不应包含外部 url() 引用");

  assert.match(html, /viewport-fit=cover/, "应支持刘海屏安全区");
  assert.match(html, /100dvh/, "应使用移动端动态视口高度 100dvh");
  assert.match(html, /safe-area-inset-bottom/, "应适配底部安全区");
  assert.match(html, /prefers-reduced-motion/, "应尊重减弱动态效果偏好");
});

test("不含危险 innerHTML 拼接且内联脚本语法合法", () => {
  assert.equal(/\.innerHTML\s*=/i.test(html), false, "不应使用 innerHTML 防止 XSS");
  assert.equal(/\.outerHTML\s*=/i.test(html), false, "不应给 outerHTML 赋值");
  assert.equal(/document\.write\s*\(/i.test(html), false, "不应使用 document.write");

  const code = extractInlineScript(html);
  assert.doesNotThrow(() => new vm.Script(code, { filename: "index.html:syntax" }));
});

test("下载离线贺卡逻辑清理运行时动态节点，避免二次打开重复叠加", () => {
  assert.match(html, /cloneOrnaments\.textContent\s*=\s*""/, "应清空克隆出的装饰灯珠");
  assert.match(html, /cloneThemeGrid\.textContent\s*=\s*""/, "应清空克隆出的主题按钮网格");
  assert.match(html, /p\.setAttribute\("d",\s*""\)/, "应重置克隆出的丝带路径");
});

test("倒计时逻辑覆盖平时、平安夜、圣诞节当天与圣诞后跨年", () => {
  const { getCountdownState } = loadApi();

  const eve = getCountdownState(new Date(2026, 11, 24, 14, 48, 22));
  assert.equal(eve.status, "eve");
  assert.match(eve.label, /平安夜/);
  assert.equal(eve.timeText, "09:11:38");

  const today = getCountdownState(new Date(2026, 11, 25, 10, 0, 0));
  assert.equal(today.status, "today");
  assert.match(today.timeText, /圣诞快乐/);

  const afterXmas = getCountdownState(new Date(2026, 11, 26, 0, 0, 0));
  assert.equal(afterXmas.status, "upcoming");
  assert.match(afterXmas.timeText, /^364天 00:00:00$/);

  const normal = getCountdownState(new Date(2026, 11, 20, 12, 30, 0));
  assert.equal(normal.status, "upcoming");
  assert.equal(normal.timeText, "4天 11:30:00");
});

test("URL 参数解析、默认回退、长度截断与 JSON 转义安全", () => {
  const { resolveConfig, escapeJsonForScript, THEME_KEYS } = loadApi();

  assert.deepEqual(THEME_KEYS, ["gold", "pink", "ice", "emerald"]);

  const fallback = resolveConfig({ from: "", theme: "gold", countdown: true }, "?theme=unknown");
  assert.equal(fallback.theme, "gold");
  assert.equal(fallback.from, "");
  assert.equal(fallback.countdown, true);

  const custom = resolveConfig(
    { from: "", theme: "gold", countdown: true },
    "?to=" + encodeURIComponent("小明") + "&theme=pink&countdown=0&from=" + encodeURIComponent("阿简".repeat(20))
  );
  assert.equal(custom.to, "小明");
  assert.equal(custom.theme, "pink");
  assert.equal(custom.countdown, false);
  assert.equal(custom.from.length, 20);

  const clearedFrom = resolveConfig({ from: "旧送信人", theme: "gold", countdown: true }, "?from=");
  assert.equal(clearedFrom.from, "");

  const escaped = escapeJsonForScript({ msg: "</script><img src=x>&test" });
  assert.equal(escaped.includes("</script>"), false);
  assert.ok(escaped.includes("\\u003c/script\\u003e"));
});

test("舒缓《平安夜》八音盒乐谱完整且可离线合成有效 WAV 音频", () => {
  const {
    SILENT_NIGHT_BEAT_SEC,
    SILENT_NIGHT_FREQ,
    SILENT_NIGHT_SCORE,
    buildSilentNightWavBuffer
  } = loadApi();

  assert.ok(SILENT_NIGHT_BEAT_SEC >= 0.55 && SILENT_NIGHT_BEAT_SEC <= 0.8, "节拍应为舒缓慢板");
  assert.ok(SILENT_NIGHT_SCORE.length >= 40, "应包含完整的《平安夜》旋律段落");

  let totalBeats = 0;
  let chordCount = 0;
  for (const step of SILENT_NIGHT_SCORE) {
    const [note, beats, chord] = step;
    assert.ok(Object.hasOwn(SILENT_NIGHT_FREQ, note), `未知旋律音符: ${note}`);
    assert.ok(beats > 0, "音符拍数必须大于 0");
    totalBeats += beats;
    if (chord) {
      chordCount += 1;
      for (const cNote of chord) {
        assert.ok(Object.hasOwn(SILENT_NIGHT_FREQ, cNote), `未知和弦音符: ${cNote}`);
      }
    }
  }
  assert.ok(totalBeats >= 68 && totalBeats <= 74, `24 小节三拍子总拍数应约 71 拍，实际: ${totalBeats}`);
  assert.ok(chordCount >= 20, "应配有柔和低音伴奏和弦");

  const wavBuf = buildSilentNightWavBuffer(11025);
  const view = new DataView(wavBuf);
  const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
  const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
  assert.equal(riff, "RIFF");
  assert.equal(wave, "WAVE");
  assert.equal(view.getUint32(24, true), 11025, "采样率应匹配参数");

  const sampleCount = view.getUint32(40, true) / 2;
  assert.ok(sampleCount > 11025 * 40, "WAV 时长应覆盖完整《平安夜》乐曲");

  let sumSq = 0;
  let maxAbs = 0;
  for (let i = 0; i < sampleCount; i++) {
    const v = view.getInt16(44 + i * 2, true) / 32768;
    sumSq += v * v;
    const a = Math.abs(v);
    if (a > maxAbs) maxAbs = a;
  }
  const rms = Math.sqrt(sumSq / sampleCount);
  assert.ok(rms > 0.08 && rms < 0.6, `RMS 响度应适中且不静音，实际: ${rms.toFixed(3)}`);
  assert.ok(maxAbs >= 0.8 && maxAbs <= 0.9, `峰值归一化应处于 0.8~0.9，实际: ${maxAbs.toFixed(3)}`);

  assert.match(html, /<audio[^>]+id="bgm-audio"[^>]+playsinline/, "应使用原生 <audio playsinline>");
  assert.match(html, /audioSession\.type\s*=\s*"playback"/, "应设置 iOS playback 媒体会话穿透静音键");
  assert.match(html, /cloneAudio\.removeAttribute\("src"\)/, "下载离线贺卡时应移除临时 blob src");
  assert.match(html, /WeixinJSBridgeReady/, "应兼容微信内置浏览器触发");
  assert.match(html, /handleFirstUserGesture/, "应支持轻点屏幕任意位置开启音乐");
  assert.match(html, /userMuted/, "用户手动暂停后不应被其他点击误重启");
});

test("螺旋丝带路径数学生成合理且无 NaN", () => {
  const { generateSpiralPoints, pointsToSmoothPath } = loadApi();
  const pts = generateSpiralPoints({
    cx: 300,
    bottomY: 662,
    topY: 96,
    maxRadius: 204,
    turns: 5.5,
    steps: 240
  });
  assert.equal(pts.length, 241);
  for (const p of pts) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), "坐标不应出现 NaN 或 Infinity");
  }
  assert.ok(pts[0].y > pts[pts.length - 1].y, "路径应从树底向树顶攀升");
  assert.ok(Math.abs(pts[pts.length - 1].x - 300) < 1, "顶部终点应收敛至中轴线");

  const d = pointsToSmoothPath(pts);
  assert.ok(d.startsWith("M "));
  assert.ok(d.includes(" Q "));
  assert.equal(/NaN|Infinity/.test(d), false);
});

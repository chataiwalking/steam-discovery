# 小小发现家 · 通识探索

面向2–8岁孩子的写实三维通识探索馆。转动地球、追踪水滴、拨动齿轮、搭建桥梁、混合彩光和分类计数，配合普通话短句讲解认识世界。

[在线探索](https://chataiwalking.github.io/steam-discovery/) · [GitHub仓库](https://github.com/chataiwalking/steam-discovery)

正式入口：[AI搭子学习馆](https://aidazi.tech/steam/)。当前按用户要求优先同步此站点，GitHub保留源码；本轮不处理GitHub Pages。

当前视觉采用真实地理/云层贴图、摄影棚HDR环境光与PBR材质，实木展台、金属齿轮、木桥和光学装置均由Three.js实时绘制。课程卡预览由真实场景截图生成，见 `node scripts/generate-previews.mjs`。资源许可见 [ASSETS.md](ASSETS.md)。

## 实验、照片和旅行

- 先选年龄。2–3 岁和家人一起辨认和触摸，4–5 岁主要比较同一种装置在两种条件下的结果，6–8 岁按目标挑战。各年龄段的发现星单独记录。
- 初次进入课堂先看演示。点击“我来试试看”后可以调整展台、做实验并拍照。对比窗保留当前课程最近两张照片，带着拍摄时的条件。点“保存观察单”会在设备上生成 PNG。切换课程、年龄、刷新或离开页面会清空没有保存的照片。
- 观察记录只统计实际完成的实验。点击旧条件可以复用参数。动手过程支持半速、暂停和继续。上一段讲解不会随步骤切换继续播放。
- 小球蹦蹦床保留原有 `catapult` 路由以兼容已收藏的链接。比较同一个球在不同下压格数下的峰值。高度刻度只表示这个模型里的相对变化。
- 在 AI搭子站点的 `/steam/` 路径，学完对应实验可以继续到中国地图。通过 `/assets/portal/field-trips.json` 获取路线，独立部署仍能完成全部科学活动。

在同级的中国行政区仓库中执行 `npm run preview:all -- --build`，可以用一个端口预览首页、科学通识和认识中国。集成测试从本仓库执行。

```sh
E2E_BASE_URL=http://127.0.0.1:5179/steam/ E2E_BROWSER_CHANNEL=chrome npm run test:e2e
```

更新封面时运行 `node scripts/generate-previews.mjs`。默认连接 5173 端口，可用 `E2E_BASE_URL` 指定实际服务。通过 `PREVIEW_ONLY=moon-phases,light` 只更新指定课程，通过 `PREVIEW_OUTPUT` 指定临时输出目录。脚本在浏览器里操作真实控件，验证暂停画面和 WebGL，隐藏操作按钮后截取展台。更新封面后重新构建以刷新资源版本。

## 内容

80个主题，按科学S、技术T、工程E、艺术A、数学M、生物B、地理G、历史H分类，每类10个。每个主题提供2–3岁感官探索、4–5岁因果实验、6–8岁发现挑战，共240套流程、720段童声讲解。各流程包括“看一看 → 动手试 → 发现规律”，完成操作后收集发现星。年龄与进度保存在当前浏览器。

技术：React 19、TypeScript、Vite、Three.js、React Three Fiber。课程按需加载，固定相机、受限DPR、页面隐藏暂停；WebGL不可用时保留二维示意与字幕、音频入口。

全部课程支持更平滑的实验运动、物体悬停/点击反馈，以及与课程参数关联的光路、水纹、场线和材料效果。水循环粒子与马赛克采用实例化绘制，统一后期处理保留清晰的实验结构，手机小屏关闭额外辉光。暂停动画后，主动操作的参数仍会更新对应静态画面。逐课改动与验收见 [场景优化记录](docs/scene-optimization.md)。

新增生物、地理、历史的逐课内容与验证见 [80课扩展记录](docs/catalog80.md)。

## 本地使用

需要Node.js 22.12以上。

```bash
npm ci
npm run dev
```

打开终端显示的本地网址。网站使用固定音频，普通访客不需要Python、模型、API Key或登录。首次点“听讲解”才播放声音。

```bash
npm run check:content  # 课程结构、720段MP3与清单完整性
npm test              # 科学状态、完成条件
npx playwright install chromium
npm run test:e2e       # 240套分龄流程及语音恢复/清理、移动布局
npm run build
npm run preview
```

本机若已安装Chrome，可使用 `E2E_BROWSER_CHANNEL=chrome npm run test:e2e`。

## 课程与场景

- `src/content/lessons.json`：网站与TTS共享的课程、分龄目标、字幕、口播和知识来源。
- `src/content/experiments.json`：44个扩展实验的参数、选项、目标与科学说明。
- `src/learning.ts`：完成条件、操作证据与基础科学关系；扩展实验需等待动画完成回报后才能计入观察。
- 2–3岁完成一次观察，4–5岁在固定选项下比较两次数值，6–8岁观察指定目标配置；已完成的证据与当前控件值分开记录。
- `src/scenes/`：三维小岛、六个基础主题与八类专题场景，模块按需动态导入。
- `src/hooks/useNarration.ts`：播放、暂停、重听、失败重试、切课取消与音频时钟。
- `public/audio/manifest.json`：音频路径、真实时长、口播文本与SHA256。

新增主题时，补充主题标识、课程数据、场景和任务条件。任何口播改动都应重新生成对应音频后运行完整性检查。

## 免费离线配音

使用Kokoro中文专用模型 `hexgrad/Kokoro-82M-v1.1-zh`，音色 `zf_001`、CPU、速度0.9。童声风格在原始WAV合成后提高3.5半音并单独补偿语速，保持讲解节奏；详细参数见public/audio/generation.json。默认系统Python 3.14不适合此依赖组合，使用独立Python 3.12环境。

```bash
uv venv --python 3.12 .venv-tts
uv pip install --python .venv-tts/bin/python -r scripts/tts-requirements.txt
.venv-tts/bin/python scripts/synthesize_narration.py --help
```

具体生成命令与样例校验见脚本帮助；默认课程输入来自 `src/content/lessons.json`。生成时需要FFmpeg。模型仅首次下载到缓存中，不进Git；成品MP3纳入仓库，网站播放时不连接TTS服务。转写核对、时长和非静音检查不能替代听感校听。

## 发布

GitHub Actions对main执行内容检查、单测、浏览器测试和生产构建，通过后发布到GitHub Pages。

生产基础路径由 `VITE_BASE_PATH=/steam-discovery/` 设置，Hash路由支持课程链接刷新。修改仓库名时需同步修改工作流内基础路径。

## 科学边界

地球自转演示固定光源且不按真实距离缩放；水蒸气不可见，路径粒子用于示意；彩光使用RGB加色，不等同颜料混色；桥梁是定性结构示意，不显示真实承重数据。来源见 [content-sources.md](content-sources.md)。

开发机浏览器、移动视口模拟、iPad或手机实机是不同的验证范围；具体交付检查记录见 [VERIFICATION.md](VERIFICATION.md)。

MIT。第三方组件和语音模型见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

### 本机已下载模型的离线重建

```bash
.venv-tts/bin/python scripts/synthesize_narration.py --samples
.venv-tts/bin/python scripts/synthesize_narration.py
python3 scripts/synthesize_narration.py --verify
```

脚本复用已校验的本地模型目录；首次下载受网络影响时，可用 `--model-dir` 指向含 `config.json`、`kokoro-v1_1-zh.pth`、`zf_001.pt` 的本地目录，权重仍须通过官方 SHA256 校验。

## 观察实验室

80 个场景支持视角切换、缩放、按需标注和慢速观察；生物、地理另有 20 个模型与过程重构。设计、范围和验收方式见 [观察实验室说明](docs/observation-lab.md)。

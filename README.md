# watermark-card

> AI 驱动的 EXIF 水印卡片生成器 — 基于 Rust WASM 的高性能图片 EXIF 信息解析与可视化渲染。

## 简介

这是一个利用 **AI 辅助开发** 的 npm 库，通过 Rust 编写的核心解析逻辑编译为 WebAssembly，在浏览器端实现高性能的 EXIF 数据提取，并自动生成类似 Apple 风格的精美水印卡片。

核心特性：
- **Rust WASM 解析引擎** — 使用 `kamadak-exif` 纯 Rust 库解析 EXIF，性能远超 JS 方案
- **Canvas 实时渲染** — 模糊背景、品牌 Logo、阴影光环，全部在浏览器端 Canvas 完成
- **20+ 相机品牌识别** — Sony、Canon、Nikon、Fujifilm、Leica 等，自动匹配品牌样式
- **灵活的排版系统** — 标题/参数可居中、左对齐、右对齐，支持分行或同行分栏

## 效果预览

| 原图 | 生成卡片 |
|------|----------|
| ![原图](examples/input.JPG) | ![卡片](examples/out.png) |

## 安装

```bash
npm install watermark-card
```

## 快速开始

直接打开 [examples/test.html](examples/test.html) 即可体验 — 拖入或点击上传图片，实时调整排版参数，一键生成 EXIF 水印卡片。

也可以本地启动开发服务器：

```bash
npm run serve
# 访问 http://localhost:3000/examples/test.html
```

## API

### `parseExif(imageData: Uint8Array): Promise<ExifData>`

解析图片的 EXIF 数据。

```ts
interface ExifData {
  make?: string;            // 相机品牌 (如 "SONY")
  model?: string;           // 相机型号 (如 "ILCE-7RM5")
  focal_length?: string;    // 实际焦距 (如 "67")
  focal_length_35mm?: string; // 35mm 等效焦距
  aperture?: string;        // 光圈 (如 "8")
  exposure_time?: string;   // 快门速度 (如 "0.002")
  iso?: string;             // ISO 感光度 (如 "100")
}
```

### `renderCard(exif, image?, options?): HTMLCanvasElement`

渲染 EXIF 水印卡片到 Canvas。

```ts
interface CardOptions {
  width?: number;        // 输出宽度，默认 800
  textStyle?: TextStyle; // 文字样式配置
}

interface TextStyle {
  font?: string;         // 字体族
  titleSize?: number;    // 标题字号 (默认按图片高度 3% 自动计算)
  detailSize?: number;   // 参数字号 (默认 2.2%)
  titleColor?: string;   // 标题颜色
  detailColor?: string;  // 参数颜色
  titleWeight?: string;  // 标题字重 (bold/normal/300-800)
  uppercase?: boolean;   // 全部大写 (默认 true)
  align?: 'left' | 'center' | 'right';  // 文字对齐
  lineMode?: 'stack' | 'split';          // stack=分行, split=同行左右分栏
  useLogo?: boolean;     // 显示品牌 Logo 图标
}
```

### `getBrandLogo(make: string): HTMLImageElement | null`

获取相机品牌的 SVG Logo 图像。支持 Sony、Canon、Nikon、Fujifilm、Leica、Olympus、Panasonic、Hasselblad、Pentax、Ricoh、Sigma、DJI、GoPro、Samsung、Apple、Huawei、Xiaomi、Zeiss、Tamron、Tokina。

## 本地开发

```bash
# 安装依赖
npm install

# 需要 Rust 工具链 + wasm-pack
rustup target add wasm32-unknown-unknown
cargo install wasm-pack

# 构建
npm run build

# 测试 (直接打开 examples/test.html 即可)
```

## 技术栈

| 层级 | 技术 | 用途 |
|------|------|------|
| 解析层 | Rust + kamadak-exif | EXIF 数据解析 |
| 编译层 | wasm-pack + wasm-bindgen | Rust → WebAssembly |
| 渲染层 | TypeScript + Canvas API | 卡片视觉渲染 |
| 品牌库 | SVG Logo (20+) | 相机品牌识别与展示 |

## 发布到 npm

```bash
# 1. 确保已构建
npm run build

# 2. 登录 npm (首次需要)
npm login

# 3. 发布
npm publish

# 如果是 scope 包 (如 @yourname/watermark-card)，需要加 --access public
# npm publish --access public
```

发布前确保 `package.json` 中 `name` 字段是你要发布的包名，且 `files` 字段包含 `dist` 和 `pkg` 目录。

## License

MIT

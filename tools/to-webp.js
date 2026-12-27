"use strict";

/**
 * 一键批量将图片压缩转换为 WebP（调用本机 Python Pillow）
 * 用法：
 *   npm run img:webp                           # 转换 source/img/posts 下所有 png/jpg/jpeg
 *   node tools/to-webp.js source/img/envelope  # 指定目录
 *   node tools/to-webp.js --delete             # 转换成功后删除原图
 *   node tools/to-webp.js --quality=80         # 自定义压缩质量（默认 82）
 */

const path = require("path");
const { spawnSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const rawArgs = process.argv.slice(2);

let targetDir = path.join(ROOT_DIR, "source", "img", "posts");
let deleteOriginal = false;
let quality = 82;
let maxWidth = 1920;

for (const arg of rawArgs) {
  if (arg === "--delete") {
    deleteOriginal = true;
  } else if (arg.startsWith("--quality=")) {
    const q = parseInt(arg.split("=")[1], 10);
    if (q >= 1 && q <= 100) quality = q;
  } else if (arg.startsWith("--max-width=")) {
    const w = parseInt(arg.split("=")[1], 10);
    if (w > 0) maxWidth = w;
  } else if (!arg.startsWith("--")) {
    targetDir = path.isAbsolute(arg) ? arg : path.resolve(ROOT_DIR, arg);
  }
}

const pyCode = `
import os, sys
from PIL import Image

target_dir = sys.argv[1]
quality = int(sys.argv[2])
max_width = int(sys.argv[3])
delete_orig = sys.argv[4] == "1"

exts = {".png", ".jpg", ".jpeg", ".bmp"}
converted = 0
saved_bytes = 0

if not os.path.isdir(target_dir):
    print(f"目录不存在: {target_dir}")
    sys.exit(1)

for root, _, files in os.walk(target_dir):
    for name in sorted(files):
        ext = os.path.splitext(name)[1].lower()
        if ext not in exts:
            continue
        src = os.path.join(root, name)
        dst = os.path.splitext(src)[0] + ".webp"
        orig_size = os.path.getsize(src)

        with Image.open(src) as im:
            if im.width > max_width:
                ratio = max_width / float(im.width)
                im = im.resize((max_width, int(im.height * ratio)), Image.Resampling.LANCZOS)
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
            im.save(dst, "WEBP", quality=quality, method=6)

        new_size = os.path.getsize(dst)
        diff = orig_size - new_size
        saved_bytes += diff
        converted += 1
        rel = os.path.relpath(dst, target_dir)
        print(f"已转换: {rel} ({orig_size/1024:.1f} KB -> {new_size/1024:.1f} KB)")
        if delete_orig:
            os.remove(src)

if converted == 0:
    print("未发现需要转换的 PNG/JPG 图片。")
else:
    print(f"\\n完成！共转换 {converted} 张图片，累计节省 {saved_bytes/1024:.1f} KB。")
`;

const result = spawnSync(
  "python",
  ["-c", pyCode, targetDir, String(quality), String(maxWidth), deleteOriginal ? "1" : "0"],
  { stdio: "inherit" }
);

if (result.error) {
  console.error("调用 Python 失败，请确认本机已安装 Python 与 Pillow：", result.error.message);
  process.exit(1);
}
process.exit(result.status || 0);

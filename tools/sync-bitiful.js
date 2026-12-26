"use strict";

/**
 * 缤纷云（Bitiful S3）零依赖增量同步脚本
 * 用法：
 *   node tools/sync-bitiful.js            # 增量上传 public/img、public/css、public/js
 *   node tools/sync-bitiful.js --dry-run  # 仅预览待上传文件，不实际上传
 *   node tools/sync-bitiful.js --force    # 忽略 ETag 对比，强制全量重传
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const ENV_FILE = path.join(ROOT_DIR, ".env.bitiful");
const TARGET_DIRS = ["img", "css", "js"];

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const FORCE = args.has("--force");

const MIME_MAP = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf"
};

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function rfc3986Encode(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

function encodeS3Key(key) {
  return key.split("/").map(rfc3986Encode).join("/");
}

function sha256Hex(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function md5Hex(data) {
  return crypto.createHash("md5").update(data).digest("hex");
}

function hmacSha256(key, data) {
  return crypto.createHmac("sha256", key).update(data).digest();
}

function signS3Request({ method, host, canonicalUri, queryParams = {}, headers = {}, body = Buffer.alloc(0), accessKey, secretKey, region }) {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body);

  const normalizedHeaders = {};
  for (const [k, v] of Object.entries(headers)) {
    normalizedHeaders[k.toLowerCase()] = String(v).trim();
  }
  normalizedHeaders["host"] = host;
  normalizedHeaders["x-amz-date"] = amzDate;
  normalizedHeaders["x-amz-content-sha256"] = payloadHash;

  const sortedHeaderKeys = Object.keys(normalizedHeaders).sort();
  const canonicalHeaders = sortedHeaderKeys.map((k) => `${k}:${normalizedHeaders[k]}\n`).join("");
  const signedHeaders = sortedHeaderKeys.join(";");

  const sortedQueryKeys = Object.keys(queryParams).sort();
  const canonicalQueryString = sortedQueryKeys
    .map((k) => `${rfc3986Encode(k)}=${rfc3986Encode(queryParams[k])}`)
    .join("&");

  const canonicalRequest = [
    method,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest)
  ].join("\n");

  const kDate = hmacSha256("AWS4" + secretKey, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    ...normalizedHeaders,
    authorization
  };
}

function collectLocalFiles(baseDir, subDirs) {
  const files = [];
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const relKey = path.relative(baseDir, fullPath).replace(/\\/g, "/");
        files.push({ fullPath, key: relKey });
      }
    }
  }
  for (const sub of subDirs) {
    walk(path.join(baseDir, sub));
  }
  return files;
}

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function listRemoteObjects(config) {
  const map = new Map();
  let continuationToken = "";

  while (true) {
    const queryParams = { "list-type": "2", "max-keys": "1000" };
    if (continuationToken) {
      queryParams["continuation-token"] = continuationToken;
    }

    const canonicalUri = config.pathStyle ? `/${encodeS3Key(config.bucket)}` : "/";
    const headers = signS3Request({
      method: "GET",
      host: config.host,
      canonicalUri,
      queryParams,
      accessKey: config.accessKey,
      secretKey: config.secretKey,
      region: config.region
    });

    const qs = Object.keys(queryParams)
      .sort()
      .map((k) => `${rfc3986Encode(k)}=${rfc3986Encode(queryParams[k])}`)
      .join("&");

    const res = await fetch(`https://${config.host}${canonicalUri}?${qs}`, { method: "GET", headers });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`列举远端文件失败 (${res.status}): ${errText.slice(0, 300)}`);
    }

    const xml = await res.text();
    const itemRegex = /<Contents>([\s\S]*?)<\/Contents>/g;
    let match;
    while ((match = itemRegex.exec(xml)) !== null) {
      const block = match[1];
      const keyMatch = /<Key>([\s\S]*?)<\/Key>/.exec(block);
      const etagMatch = /<ETag>([\s\S]*?)<\/ETag>/.exec(block);
      if (keyMatch && etagMatch) {
        const key = decodeXmlEntities(keyMatch[1]);
        const etag = decodeXmlEntities(etagMatch[1]).replace(/^"|"$/g, "").toLowerCase();
        map.set(key, etag);
      }
    }

    const truncated = /<IsTruncated>true<\/IsTruncated>/.test(xml);
    const nextTokenMatch = /<NextContinuationToken>([\s\S]*?)<\/NextContinuationToken>/.exec(xml);
    if (truncated && nextTokenMatch) {
      continuationToken = decodeXmlEntities(nextTokenMatch[1]);
    } else {
      break;
    }
  }

  return map;
}

async function uploadFile(config, fileObj, content) {
  const ext = path.extname(fileObj.key).toLowerCase();
  const contentType = MIME_MAP[ext] || "application/octet-stream";
  const cacheControl = fileObj.key.startsWith("img/")
    ? "public, max-age=31536000, immutable"
    : "public, max-age=604800, stale-while-revalidate=86400";

  const canonicalUri = config.pathStyle
    ? `/${encodeS3Key(config.bucket)}/${encodeS3Key(fileObj.key)}`
    : `/${encodeS3Key(fileObj.key)}`;
  const headers = signS3Request({
    method: "PUT",
    host: config.host,
    canonicalUri,
    headers: {
      "content-type": contentType,
      "cache-control": cacheControl
    },
    body: content,
    accessKey: config.accessKey,
    secretKey: config.secretKey,
    region: config.region
  });

  const res = await fetch(`https://${config.host}${canonicalUri}`, {
    method: "PUT",
    headers,
    body: content
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`上传失败 ${fileObj.key} (${res.status}): ${errText.slice(0, 300)}`);
  }
}

async function main() {
  loadEnvFile(ENV_FILE);

  if (!fs.existsSync(PUBLIC_DIR)) {
    console.error("未找到 public 目录，请先运行 npm run build。");
    process.exit(1);
  }

  const localFiles = collectLocalFiles(PUBLIC_DIR, TARGET_DIRS);
  console.log(`扫描完成：共找到 ${localFiles.length} 个待同步静态资源（目录：${TARGET_DIRS.join(", ")}）。`);

  if (DRY_RUN && (!process.env.BITIFUL_ACCESS_KEY || !process.env.BITIFUL_SECRET_KEY)) {
    const totalBytes = localFiles.reduce((sum, f) => sum + fs.statSync(f.fullPath).size, 0);
    console.log(`[dry-run] 总体积约 ${(totalBytes / 1024 / 1024).toFixed(2)} MB（未配置密钥，仅统计本地文件）。`);
    return;
  }

  const accessKey = process.env.BITIFUL_ACCESS_KEY;
  const secretKey = process.env.BITIFUL_SECRET_KEY;
  const bucket = process.env.BITIFUL_BUCKET || "ethereal-blog";
  const endpointHost = (process.env.BITIFUL_ENDPOINT || "s3.bitiful.net").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const region = process.env.BITIFUL_REGION || "cn-east-1";
  const pathStyle = (process.env.BITIFUL_PATH_STYLE || "true").toLowerCase() !== "false";

  if (!accessKey || !secretKey) {
    console.error("缺少缤纷云密钥：请先复制 .env.bitiful.example 为 .env.bitiful 并填入 BITIFUL_ACCESS_KEY 与 BITIFUL_SECRET_KEY。");
    process.exit(1);
  }

  const config = {
    accessKey,
    secretKey,
    bucket,
    region,
    pathStyle,
    host: pathStyle ? endpointHost : `${bucket}.${endpointHost}`
  };

  let remoteMap = new Map();
  if (!FORCE) {
    console.log(`正在获取远端文件列表（${config.host}）以进行增量比对...`);
    remoteMap = await listRemoteObjects(config);
    console.log(`远端已有 ${remoteMap.size} 个对象。`);
  }

  let uploaded = 0;
  let skipped = 0;
  let uploadedBytes = 0;

  for (const fileObj of localFiles) {
    const content = fs.readFileSync(fileObj.fullPath);
    const localMd5 = md5Hex(content);
    const remoteEtag = remoteMap.get(fileObj.key);

    if (!FORCE && remoteEtag === localMd5) {
      skipped += 1;
      continue;
    }

    if (DRY_RUN) {
      console.log(`[dry-run] 将上传: ${fileObj.key} (${(content.length / 1024).toFixed(1)} KB)`);
      uploaded += 1;
      uploadedBytes += content.length;
      continue;
    }

    await uploadFile(config, fileObj, content);
    uploaded += 1;
    uploadedBytes += content.length;
    console.log(`已上传 [${uploaded}]: ${fileObj.key} (${(content.length / 1024).toFixed(1)} KB)`);
  }

  console.log(
    `\n同步完成！上传 ${uploaded} 个（${(uploadedBytes / 1024 / 1024).toFixed(2)} MB），跳过未变更 ${skipped} 个。`
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});

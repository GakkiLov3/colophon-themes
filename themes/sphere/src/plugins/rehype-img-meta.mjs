import fs from "node:fs"
import path from "node:path"

export function readImageSize(publicDir, src) {
  if (typeof src !== "string") return null
  const clean = src.split(/[?#]/)[0].trim()
  if (!clean || /^https?:\/\//i.test(clean) || clean.startsWith("//") || clean.startsWith("data:")) {
    return null
  }
  let rel = clean.replace(/^\/+/, "")
  if (!rel) return null
  try {
    rel = decodeURIComponent(rel)
  } catch {
    return null
  }
  let realPublic
  let realFull
  try {
    realPublic = fs.realpathSync(publicDir)
    const candidate = path.resolve(realPublic, rel)
    realFull = fs.realpathSync(candidate)
  } catch {
    return null
  }
  if (!realFull.startsWith(realPublic + path.sep)) return null
  let buf
  try {
    if (!fs.statSync(realFull).isFile()) return null
    buf = fs.readFileSync(realFull)
  } catch {
    return null
  }
  if (buf.length < 10) return null

  // PNG
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const width = buf.readUInt32BE(16)
    const height = buf.readUInt32BE(20)
    if (width > 0 && height > 0) return { width, height }
  }

  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    const width = buf.readUInt16LE(6)
    const height = buf.readUInt16LE(8)
    if (width > 0 && height > 0) return { width, height }
  }

  // WebP
  if (buf.length >= 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16)
    if (chunk === "VP8X") {
      const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16))
      const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16))
      if (width > 0 && height > 0) return { width, height }
    }
    if (chunk === "VP8 " && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = buf.readUInt16LE(26) & 0x3fff
      const height = buf.readUInt16LE(28) & 0x3fff
      if (width > 0 && height > 0) return { width, height }
    }
    if (chunk === "VP8L" && buf[20] === 0x2f) {
      const b0 = buf[21]
      const b1 = buf[22]
      const b2 = buf[23]
      const b3 = buf[24]
      const width = 1 + (((b1 & 0x3f) << 8) | b0)
      const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6))
      if (width > 0 && height > 0) return { width, height }
    }
  }

  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i += 1
        continue
      }
      while (i < buf.length && buf[i] === 0xff) i += 1
      if (i >= buf.length) break
      const marker = buf[i++]
      if (marker === 0xd9 || marker === 0xda) break
      if (i + 2 > buf.length) break
      const segLen = buf.readUInt16BE(i)
      if (segLen < 2 || i + segLen > buf.length) break
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
      if (isSof && i + 7 < buf.length) {
        const height = buf.readUInt16BE(i + 3)
        const width = buf.readUInt16BE(i + 5)
        if (width > 0 && height > 0) return { width, height }
      }
      i += segLen
    }
  }

  // SVG
  if (rel.toLowerCase().endsWith(".svg")) {
    const head = buf.toString("utf8", 0, Math.min(buf.length, 4096))
    const wMatch = head.match(/\bwidth\s*=\s*["']\s*(\d+(?:\.\d+)?)(?:px)?\s*["']/i)
    const hMatch = head.match(/\bheight\s*=\s*["']\s*(\d+(?:\.\d+)?)(?:px)?\s*["']/i)
    if (wMatch && hMatch) {
      const width = Math.round(Number(wMatch[1]))
      const height = Math.round(Number(hMatch[1]))
      if (width > 0 && height > 0) return { width, height }
    }
    const vb = head.match(/\bviewBox\s*=\s*["']\s*[\d.\-]+\s+[\d.\-]+\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*["']/i)
    if (vb) {
      const width = Math.round(Number(vb[1]))
      const height = Math.round(Number(vb[2]))
      if (width > 0 && height > 0) return { width, height }
    }
  }

  return null
}

function walk(node, publicDir) {
  if (!node || typeof node !== "object") return
  if (node.type === "element" && node.tagName === "img") {
    const props = (node.properties ||= {})
    if (!props.loading) props.loading = "lazy"
    if (!props.decoding) props.decoding = "async"
    if (props.width == null || props.height == null) {
      const size = readImageSize(publicDir, props.src)
      if (size) {
        if (props.width == null) props.width = size.width
        if (props.height == null) props.height = size.height
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child, publicDir)
  }
}

export function rehypeImgMeta() {
  const publicDir = path.resolve(process.cwd(), "public")
  return (tree) => {
    walk(tree, publicDir)
  }
}

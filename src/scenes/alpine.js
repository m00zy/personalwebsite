// Split the snowfield into sunlit facets and shaded gullies. The same
// skyline samples drive the silhouette, the folds and the contour lines.
export function alpineFaces(c, skyline, W, H, rand) {
  const last = skyline.length - 1
  const unit = Math.min(H / 850, W / 800)
  const at = (x) => skyline[Math.max(0, Math.min(last, Math.round(x)))]
  for (let x = 0; x < W; x += (5 + rand() * 15) * unit) {
    const top = at(x)
    const slope = (at(x + 6) - at(x - 6)) / 12
    const drop = H * (0.045 + rand() * 0.225)
    const run = drop * (rand() * 0.62 - 0.52 - 0.25 * slope)
    const spread = unit * (12 + rand() * 59)
    const fold = new Path2D()
    fold.moveTo(x, top - 1)
    for (let r = 1; r <= 18; r++) {
      const t = r / 18
      fold.lineTo(x + run * t + unit * (6 * Math.sin(t * 9 + x) + rand() * 8), top + drop * t)
    }
    for (const side of [-1, 1]) {
      const face = new Path2D(fold)
      for (let r = 18; r >= 0; r--) {
        const t = r / 18
        face.lineTo(x + run * t + side * spread * (1 - t) * (0.35 + rand() * 0.65), top + drop * t)
      }
      c.fillStyle = side < 0 ? '#ffffffa3' : slope > 0 ? '#416d9d58' : '#6692bd44'
      c.fill(face)
    }
    c.lineWidth = 0.8
    c.strokeStyle = '#faffffb0'
    c.stroke(fold)
  }
  for (let k = 0; k < 20; k++) {
    c.beginPath()
    for (let x = 0; x <= W; x += 2) {
      const shift = k * unit * (2.2 + 1.1 * Math.sin(x * 0.023))
      const y = at(x + shift) + H * k * (0.0085 + 0.002 * Math.sin(x * 0.025 + k * 0.08))
      c.lineTo(x, y)
    }
    c.strokeStyle = k % 4 ? '#ffffff99' : '#4675a568'
    c.lineWidth = k % 4 ? 0.7 : 0.9
    c.stroke()
  }
}

// Small, partly submerged pieces of ice on the glacial lake.
const floes = [
  [0.035, 0.11, 0.07],
  [0.12, 0.095, 0.025],
  [0.18, 0.17, 0.044],
  [0.3, 0.075, 0.025],
  [0.41, 0.135, 0.065],
  [0.465, 0.125, 0.02],
  [0.273, 0.36, 0.082],
  [0.194, 0.39, 0.03],
  [0.39, 0.51, 0.049],
  [0.51, 0.56, 0.033],
  [0.605, 0.67, 0.093],
  [0.69, 0.635, 0.027],
  [0.96, 0.18, 0.046],
]
const narrowFloes = [
  [0.08, 0.16, 0.128],
  [0.18, 0.38, 0.192],
  [0.34, 0.406, 0.054],
  [0.45, 0.525, 0.09],
]
export function glacialIce(c, W, sea, depth, mobile, px, py) {
  for (const [u, v, size] of mobile ? narrowFloes : floes) {
    const w = Math.min(size * W, depth * 0.43)
    const x = W * u + px * v * 7,
      y = sea + depth * v + py * v * 2
    const h = w * (0.13 + 0.055 * Math.cos(63 * u))
    c.save()
    c.translate(x, y)
    c.scale(w, h)
    // A broken top edge, a shaded face and a short reflection.
    const phase = 127 * u
    const crest = new Path2D()
    crest.moveTo(-0.5, 0)
    for (let i = 0; i <= 22; i++) {
      const t = i / 22
      const edge = Math.min(1, t * 7, (1 - t) * 9)
      const shape =
        0.66 +
        0.22 * Math.sin(8 * t + phase) +
        0.12 * Math.cos(19 * t + phase) +
        0.08 * Math.cos(58 * t + phase)
      crest.lineTo(t - 0.5, -shape * edge)
    }
    crest.closePath()
    c.fillStyle = '#4a96a881'
    c.beginPath()
    c.ellipse(0, 0.046, 0.57, 0.14, 0, 0, Math.PI * 2)
    c.fill()
    c.save()
    c.scale(1, -0.52)
    c.fillStyle = '#488da76e'
    c.fill(crest)
    c.restore()
    c.fillStyle = '#f7feff'
    c.fill(crest)
    c.clip(crest)
    for (let i = 0; i < 8; i++) {
      const start = i / 8 - 0.5
      const top = -0.48 + 0.28 * Math.sin(i * 2 + phase)
      c.beginPath()
      c.moveTo(start, 0)
      c.lineTo(start - 0.015, top)
      c.lineTo(start + 0.077, top - 0.1)
      c.lineTo(start + 0.14, top + 0.06)
      c.lineTo(start + 0.15, 0)
      c.fillStyle = ['#a2d3e4', '#b4e0ef', '#80afc7', '#ccebf1'][i % 4]
      c.fill()
    }
    c.restore()
    c.beginPath()
    c.moveTo(x - w * 0.73, y)
    c.lineTo(x + w * 0.59, y)
    c.moveTo(x - w * 0.27, y + h * 0.34)
    c.lineTo(x + w * 0.66, y + h * 0.34)
    c.strokeStyle = '#ffffffce'
    c.lineWidth = 0.85
    c.stroke()
  }
}

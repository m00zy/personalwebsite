// Cache the tree and roots. Each outer spray of leaves pivots from its own fork.
export function createForest(canvas) {
  const c = canvas.getContext('2d')
  let print, layout, sprays, shade
  function build(g) {
    const { W, H, X, Y, A, B, mobile } = g
    const unit = Math.min(W / 1100, H / 770)
    const sunX = X + A * 0.19,
      sunY = Y + B * 0.085
    print = document.createElement('canvas')
    print.width = canvas.width
    print.height = canvas.height
    let p = print.getContext('2d')
    p.scale(print.width / W, print.height / H)
    p.lineCap = 'round'
    let seed = 7641
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const pick = (xs) => xs[Math.floor(rand() * xs.length)]
    sprays = []
    // Collect a small branch or fern, then rasterize it once at display scale.
    let collect
    function movable(x, y, fern, paint) {
      const paths = []
      let left = x,
        top = y,
        right = x,
        bottom = y
      const bound = (u, v) => {
        left = Math.min(left, u)
        right = Math.max(right, u)
        top = Math.min(top, v)
        bottom = Math.max(bottom, v)
      }
      collect = (path, color, width, x1, y1, x2, y2) => {
        bound(x1, y1)
        bound(x2, y2)
        paths.push([path, color, width])
      }
      paint()
      collect = null
      if (right < -32 || left > W + 32 || top > H + 32 || bottom < -32) return
      const sprite = document.createElement('canvas')
      const scale = Math.min(canvas.width / W, 1.8)
      const pad = 6 * unit + 2
      left -= pad
      top -= pad
      sprite.width = Math.ceil((right - left + pad) * scale)
      sprite.height = Math.ceil((bottom - top + pad) * scale)
      const ctx = sprite.getContext('2d')
      ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale)
      ctx.lineCap = 'round'
      for (const [path, color, width] of paths) {
        if (width) {
          ctx.strokeStyle = color
          ctx.lineWidth = width
          ctx.stroke(path)
        } else {
          ctx.fillStyle = color
          ctx.fill(path)
        }
      }
      sprays.push({ sprite, x, y, left, top, scale, fern })
    }
    const glow = (x, y, w, h, color) => {
      p.save()
      p.translate(x, y)
      p.scale(w, h)
      const grad = p.createRadialGradient(0, 0, 0, 0, 0, 1)
      grad.addColorStop(0, color)
      grad.addColorStop(1, color.slice(0, 7) + '00')
      p.fillStyle = grad
      p.fillRect(-1, -1, 2, 2)
      p.restore()
    }
    function stroke(x, y, points, ink, weight) {
      const path = new Path2D()
      path.moveTo(x, y)
      path.bezierCurveTo(...points)
      if (collect) return collect(path, ink, weight, x, y, points[4], points[5])
      p.lineWidth = weight
      p.strokeStyle = ink
      p.stroke(path)
    }
    function leaf(x, y, angle, len, ink) {
      const dx = Math.cos(angle) * len,
        dy = Math.sin(angle) * len
      const path = new Path2D()
      path.moveTo(x, y)
      path.quadraticCurveTo(x + dx * 0.45 - dy * 0.29, y + dy * 0.45 + dx * 0.29, x + dx, y + dy)
      path.quadraticCurveTo(x + dx * 0.54 + dy * 0.2, y + dy * 0.54 - dx * 0.2, x, y)
      if (collect) collect(path, ink, 0, x, y, x + dx, y + dy)
      else {
        p.fillStyle = ink
        p.fill(path)
      }
      if (len > 10)
        stroke(
          x,
          y,
          [x, y, x + dx * 0.38, y + dy * 0.38, x + dx * 0.83, y + dy * 0.83],
          '#0e271981',
          0.52,
        )
    }
    const greens = ['#75ad9777', '#dddf8c99', '#91a96899', '#81994daa', '#96c5b277', '#e6c78b77']
    function branch(x, y, a, len, r, n, bright, captured = false) {
      if (bright && n === 3 && !captured)
        return movable(x, y, false, () => branch(x, y, a, len, r, n, bright, true))
      const turn = (rand() - 0.5) * 0.75
      const u = x + Math.cos(a) * len,
        v = y + Math.sin(a) * len
      const path = [
        x + Math.cos(a + turn) * len * 0.49,
        y + Math.sin(a + turn) * len * 0.49,
        u - Math.cos(a - turn) * len * 0.24,
        v - Math.sin(a - turn) * len * 0.24,
        u,
        v,
      ]
      stroke(x, y, path, bright ? '#10281ffe' : '#1a342d99', r)
      stroke(x, y, path, bright ? '#bbca807d' : '#b9d19826', Math.min(0.86, r * 0.68))
      if (n > 0) {
        for (const d of [-1, 1])
          branch(
            u,
            v,
            a + d * (0.17 + rand() * 0.68) - 0.05,
            len * (0.57 + rand() * 0.25),
            r * 0.65,
            n - 1,
            bright,
          )
        if (n >= 3) branch(u, v, a + turn, len * 0.62, r * 0.45, n - 2, bright)
      } else {
        for (let i = 0; i < 8; i++) {
          const l = (3 + rand() * 11) * unit
          const lx = u + (rand() - 0.5) * len * 1.45,
            ly = v + (rand() - 0.5) * len
          const angle = a + (rand() - 0.5) * 3
          const flutter = bright ? rand() : 0
          leaf(lx, ly, angle, l * (1 + flutter * 0.08), bright ? pick(greens) : '#7eaa6b42')
        }
      }
    }
    p.fillStyle = '#0a211b'
    p.fillRect(0, 0, W, H)
    glow(W * 0.46, H * 0.16, W * 0.73, H * 0.85, '#718753')
    glow(sunX, sunY, W * 0.52, H * 0.54, '#e6d781')
    glow(W * 0.86, H * 0.27, W * 0.45, H * 0.56, '#426e7999')
    glow(W * 0.31, H * 0.91, W * 0.36, H * 0.4, '#86935655')
    // Receding columns and forked crowns.
    for (let i = 0; i < 36; i++) {
      const x = rand() * W,
        w = (4 + rand() ** 3 * 50) * unit,
        lean = (rand() - 0.5) * W * 0.21
      const y = H * (0.19 + 0.4 * rand())
      stroke(
        x,
        H,
        [x + lean * 0.16, H * 0.62, x + lean * 0.49, y, x + lean, -H * 0.05],
        '#0a221b35',
        w,
      )
      branch(x + lean * 0.48, y, -1.57 + (rand() - 0.5) * 2, H * 0.135, w * 0.25, 4, false)
    }
    for (let i = 0; i < 62; i++) {
      const x = rand() * W
      glow(x, rand() * H * 0.36, 18 * unit, 13 * unit, '#d3ef8e27')
    }
    for (let i = 0; i < 28; i++) {
      const x = sunX + (rand() - 0.23) * W * 1.35
      const beam = p.createLinearGradient(0, sunY, 0, H * 0.78)
      beam.addColorStop(0, '#ffefac15')
      beam.addColorStop(1, '#fff1b000')
      p.fillStyle = beam
      p.beginPath()
      p.moveTo(sunX + (rand() - 0.5) * A * 0.54, 0)
      p.lineTo(x, H * 0.78)
      p.lineTo(x + rand() * W * 0.1, H * 0.78)
      p.fill()
    }
    for (let i = 0; i < 19; i++) {
      branch(
        X + A * (0.43 + rand() * 0.33),
        Y + 1,
        -1.55 + (rand() - 0.5) * 2.8,
        A * (0.24 + rand() * 0.24),
        A * (0.02 + rand() * 0.075),
        5,
        true,
      )
    }
    // Sweep the outer limbs inwards, leaving a clearing for the title.
    for (const side of [-1, 1]) {
      const edge = side === 1 ? W : 0
      for (let n = 0; n < 10; n++) {
        const y = (0.25 + (mobile ? 0.29 : 0.41) * rand()) * H
        const a = side === 1 ? -2.28 + rand() * 0.58 : -0.5 - rand() * 0.88
        branch(
          edge + side * unit * 20,
          y,
          a,
          (0.12 + rand() * 0.23) * H,
          unit * (6 + rand() * 24),
          6,
          true,
        )
      }
      for (let j = 0; j < 76; j++) {
        const offset = (rand() - 0.14) * unit * 92
        stroke(
          edge - side * offset,
          H,
          [
            edge + side * offset * 0.6,
            H * 0.6,
            edge - side * offset,
            H * 0.33,
            edge - side * offset * 2,
            -40,
          ],
          j % 4 ? '#132a21bb' : '#97a66677',
          j % 4 ? unit * 7 : 0.74,
        )
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = rand() * W
      branch(x, -10, rand() * Math.PI, unit * (35 + rand() * 74), 5 * unit, 5, true)
    }
    // Low branches disappear behind the print rather than ending at the margin.
    for (let i = 0; i < 7; i++)
      branch(-12, H * (0.36 + rand() * 0.18), -0.5 - rand() * 0.67, X * 0.42, unit * 8, 5, true)
    glow(X + A, Y + B * 0.21, A * 0.45, B * 0.32, '#fff9bf52')
    glow(X, Y + B * 0.11, A * 0.29, B * 0.18, '#fff29d44')
    const base = Y + B
    for (let i = 0; i < 16; i++) {
      const dir = i % 3 ? 1 : -1
      const x = X + A * (0.52 + rand() * 0.27)
      const end = x + dir * W * (0.22 + rand() * 0.61)
      const y = base + H * (mobile ? 0.34 + rand() * 0.28 : 0.12 + rand() * 0.29)
      const bend = (rand() - 0.5) * H * 0.13
      const width = (0.014 + rand() * 0.064) * A

      const phases = [rand() * 6, rand() * 6]
      for (let j = 0; j < 17; j++) {
        const d = width * (j / 16 - 0.5)
        const ink = j === 0 ? '#071913' : pick(['#818c61', '#a79872', '#536f45', '#719589'])
        const grad = p.createLinearGradient(x, base, end, y)
        grad.addColorStop(0, ink + (j === 0 ? 'bb' : '72'))
        grad.addColorStop(1, ink + '00')
        p.beginPath()
        for (let k = 0; k <= 60; k++) {
          const t = k / 60,
            s = 1 - t
          const wobble = Math.sin(t * 12 + phases[0]) + Math.sin(t * 22 + phases[1]) * 0.45
          const u = x + (end - x) * t ** 1.65 + d * s * s
          const v =
            base -
            1 +
            (y - base) * (1 - s ** 3) +
            t * s * (bend + wobble * width) +
            d * dir * t * s * 2
          p.lineTo(u, v)
        }
        p.strokeStyle = grad
        p.lineWidth = j === 0 ? width * 0.58 : rand() * 0.8 + 0.24
        p.stroke()
      }
    }
    function fern(x, y, a, len) {
      return movable(x, y, true, () => {
        let u = x,
          v = y
        for (let i = 0; i < 35; i++) {
          const t = i / 35
          const angle = a + Math.cos(a) * (t - 0.5) * 1.3
          const dx = (Math.cos(angle) * len) / 35,
            dy = (Math.sin(angle) * len) / 35
          stroke(u, v, [u, v, u + dx, v + dy, u + dx, v + dy], '#a2b967aa', (1.5 - t) * unit)
          for (const d of [-1, 1])
            leaf(
              u,
              v,
              angle + d * (1.13 - t * 0.66),
              len * (0.05 + 0.15 * Math.sin(Math.PI * t ** 0.74)) * (1 - t * 0.6),
              pick(greens),
            )
          u += dx
          v += dy
        }
      })
    }
    for (let i = 0; i < 54; i++) {
      const x = rand() * W
      fern(x, H * 1.03, -0.32 - rand() * 2.4, (mobile ? W / 540 : unit) * (54 + rand() * 152))
    }
    for (const side of [1, -1])
      for (let i = 0; i < 12; i++)
        fern(
          side === 1 ? 0 : W,
          H * (0.58 + rand() * 0.34),
          side === 1 ? -0.2 - rand() : -3 + rand(),
          unit * (60 + rand() * 154),
        )
    // Pool of shadow behind the typography.
    shade = document.createElement('canvas')
    shade.width = Math.ceil(W)
    shade.height = Math.ceil(H)
    p = shade.getContext('2d')
    const shadow = p.createLinearGradient(0, 0, 0, H)
    for (const [t, col] of [
      [0, '#07191200'],
      [mobile ? 0.32 : 0.24, '#07191200'],
      [mobile ? 0.54 : 0.58, '#081b1788'],
      [0.81, '#07191444'],
      [1, '#041611e6'],
    ])
      shadow.addColorStop(t, col)
    p.fillStyle = shadow
    p.fillRect(0, 0, W, H)
    glow(W * 0.12, H * 0.92, W * 0.26, H * 0.13, '#041710b0')
    glow(W * 0.9, H * 0.91, W * 0.28, H * 0.13, '#061611aa')
    const cx = g.copyX + g.copyW / 2,
      cy = g.copyY + g.copyH / 2
    for (let i = 0; i < 2; i++) glow(cx, cy, g.copyW * 0.85, g.copyH * 1.32, '#091e19db')
    layout = g
  }
  return function render(g, px, py, waves, now) {
    if (
      !layout ||
      ['W', 'H', 'A', 'B', 'X', 'Y', 'copyW', 'copyH', 'copyX', 'copyY'].some(
        (key) => layout[key] !== g[key],
      ) ||
      print.width !== canvas.width
    )
      build(g)
    const { W, H } = g
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    c.drawImage(print, 0, 0, W, H)
    const t = now * 0.001
    // A travelling breeze bends the tips, leaving the trunk and photo fixed.
    for (const { sprite, x, y, left, top, scale, fern } of sprays) {
      const phase = (6 * x) / W + (2 * y) / H
      const wind = Math.sin(t * 1.34 - phase) + 0.42 * Math.sin(t * 2.51 - phase * 1.84)
      const near = Math.hypot(x / W - (px + 1) / 2, y / H - (py + 1) / 2)
      let turn = wind * (fern ? 0.042 : 0.055) + (px + 0.35 * py) * 0.09 * Math.exp(-near * 3)
      for (const gust of waves) {
        const radius = Math.hypot(x - gust.x, y - gust.y)
        const age = (now - gust.start) / 1900 - (radius / Math.hypot(W, H)) * 0.62
        if (age > 0 && age < 0.37) turn += 0.24 * Math.sin(age * 17) * Math.sin(age * 8.5)
      }
      c.save()
      c.translate(x, y)
      c.rotate(turn)
      c.drawImage(sprite, left - x, top - y, sprite.width / scale, sprite.height / scale)
      c.restore()
    }
    c.drawImage(shade, 0, 0, W, H)
  }
}

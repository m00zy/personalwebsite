// Sampled edges of the 1536 x 1152 photograph, with its slight horizon tilt.
export function waterline({ X, Y, A, B }, x) {
  return Y + B * (0.301 - 0.033 * Math.max(0, Math.min(1, (x - X) / A)))
}
export function createIsland(canvas) {
  const c = canvas.getContext('2d')
  let plate, layout, rows, shadow
  function build(g) {
    const { W, H, X, Y, A, B, mobile } = g
    let seed = 7641
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    plate = document.createElement('canvas')
    plate.width = canvas.width
    plate.height = canvas.height
    const p = plate.getContext('2d')
    p.scale(plate.width / W, plate.height / H)
    const horizon = waterline(g, 0)
    const sky = p.createLinearGradient(0, 0, 0, horizon)
    for (const [t, ink] of [
      [0, '#67a2e8'],
      [Y / horizon, '#87bdf4'],
      [1, '#def5ff'],
    ])
      sky.addColorStop(t, ink)
    p.fillStyle = sky
    p.fillRect(0, 0, W, H)
    for (let j = 0; j < 42; j++) {
      const x = rand() * W,
        y = rand() * horizon * 0.68,
        span = (0.08 + rand() * 0.32) * W
      p.strokeStyle = '#fffefa35'
      p.lineWidth = 0.72
      p.beginPath()
      p.moveTo(x - span, y)
      p.bezierCurveTo(x - span * 0.5, y - 17, x, y + 16, x + span, y - 5)
      p.stroke()
    }
    // Fluted ridges recede towards the far islands.
    const leftHeight = B * 0.15
    const rightHeight = B * 0.01
    for (let layer = 0; layer < 4; layer++) {
      const ridge = (x) => {
        const d = Math.max(X - x, x - X - A)
        const u = d / H
        let height
        if (x <= X) {
          height =
            leftHeight +
            Math.min(1, u * 5) *
              H *
              (0.024 * Math.sin(11 * u + layer * 0.9) +
                0.012 * Math.sin(25 * u) +
                0.007 * Math.cos(49 * u) +
                (0.027 - layer * 0.019))
        } else if (x >= X + A) {
          height = rightHeight + Math.min(1, u * 6) * H * (0.03 + 0.023 * Math.sin(26 * u + layer))
        } else {
          // Continue the coast behind the photo. Nearer ridges end sooner,
          // and the extra relief fades out at both photographed edges.
          const t = (x - X) / A
          const slope = Math.max(0, Math.min(1, (t - 0.18 + layer * 0.06) / 0.34))
          const cape = 1 - slope * slope * (3 - 2 * slope)
          const relief = 0.021 * Math.sin(26 * t + layer) + 0.009 * Math.sin(61 * t)
          const islands = (1 - layer / 3) * (0.021 + 0.015 * Math.cos(23 * t + layer))
          height =
            rightHeight +
            (leftHeight - rightHeight) * cape +
            B * Math.sin(Math.PI * t) * (relief * cape + islands)
        }
        return Math.max(1, height + B * 0.006 * Math.sin(d * 0.13) + B * 0.002 * Math.cos(d * 0.58))
      }
      for (let k = 0; k < 23; k++) {
        p.beginPath()
        for (let x = -1; x < W + 3; x += 2) {
          const shift =
            k * B * 0.004 * Math.sin(x * 0.02 + layer) * Math.min(1, (Math.abs(x - X) / B) * 3)
          const y = waterline(g, x) - ridge(x + shift) * (1 - k / 22)
          p.lineTo(x, y + rand() * 1.35)
        }
        if (k === 0) {
          p.lineTo(W, H)
          p.lineTo(0, H)
          p.closePath()
          p.fillStyle = ['#9dbbc9', '#7093a6', '#5c8180', '#446672'][layer]
          p.fill()
        }
        p.strokeStyle = k === 0 ? '#dbeeb599' : k % 4 === 1 ? '#152f4259' : '#b7cc9470'
        p.lineWidth = k === 0 ? 1.5 : 0.7
        p.stroke()
      }
    }
    const water = p.createLinearGradient(0, horizon - B * 0.033, 0, H)
    for (const [t, color] of [
      [0, '#afd5f0'],
      [0.12, '#589dcc'],
      [0.38, '#217b94'],
      [0.68, '#126474'],
      [1, '#0b4a56'],
    ])
      water.addColorStop(t, color)
    p.fillStyle = water
    p.beginPath()
    p.moveTo(0, horizon)
    p.lineTo(X, horizon)
    p.lineTo(X + A, waterline(g, W))
    p.lineTo(W, waterline(g, W))
    p.lineTo(W, H)
    p.lineTo(0, H)
    p.fill()
    // Staggered ribbons of reflected sky, increasingly spaced in the foreground.
    rows = []
    const rowCount = 148
    for (let i = 0; i < rowCount; i++) {
      const z = (i / (rowCount - 1)) ** 1.82
      const span = 19 + z * 114
      const segments = []
      for (let x = -span; x < W; x += span * (0.34 + rand() * 0.94)) {
        segments.push([x, span * (0.15 + rand()), rand() * 6, rand()])
      }
      rows.push({ z, segments, phase: rand() * 6.28 })
    }
    shadow = c.createRadialGradient(
      g.copyX + g.copyW * 0.46,
      g.copyY + g.copyH * 0.57,
      0,
      g.copyX + g.copyW * 0.46,
      g.copyY + g.copyH * 0.57,
      g.copyW * 0.84,
    )
    shadow.addColorStop(0, '#052f42e6')
    shadow.addColorStop(0.44, '#07374ccc')
    shadow.addColorStop(1, '#123d4a00')
    if (!mobile) {
      for (const [x, y, r] of [
        [0.13, 0.38, 9],
        [0.17, 0.28, 7],
        [0.19, 0.43, 5],
      ]) {
        const u = x * W,
          v = y * horizon
        p.beginPath()
        p.moveTo(u - r, v - 3)
        p.quadraticCurveTo(u - r * 0.35, v - 4, u, v)
        p.quadraticCurveTo(u + r * 0.36, v - 5, u + r, v - 4)
        p.strokeStyle = '#314c67a8'
        p.lineWidth = 1.2
        p.stroke()
      }
    }
    layout = g
  }
  return (g, px, py, waves, now) => {
    if (layout !== g) build(g)
    const { W, H } = g,
      t = now * 0.001
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    c.drawImage(plate, 0, 0, W, H)
    for (const { z, segments, phase } of rows) {
      const sway = Math.sin(t * 0.85 + phase)
      const height = 1 + z * 9
      for (const [x0, w, a, shade] of segments) {
        const x = x0 + height * (sway + px * 1.5)
        const sea = waterline(g, x)
        let y = sea + (H - sea) * z + height * (Math.sin(x * 0.022 + phase + t * 0.76) + py * 0.44)
        const r = Math.hypot((x - (px + 1) * W * 0.5) * 0.36, y - (py + 1) * H * 0.5)
        y += Math.exp(-r * 0.027) * Math.sin(r * 0.13 - t * 2) * height * 0.7
        for (const wave of waves) {
          const age = (now - wave.start) / 1900
          const d = Math.hypot((x - wave.x) * 0.38, y - wave.y) - age * H * 0.2
          y += Math.exp((-d * d) / 500) * Math.cos(d * 0.21) * 9 * (1 - age)
        }
        if (y < sea) continue
        const glare = Math.max(0, Math.sin(t * 1.7 + a + phase))
        c.globalAlpha = 0.17 + glare * 0.34
        c.fillStyle = shade < 0.45 ? '#072e49' : shade > 0.92 ? '#fffee6' : '#9de4f4'
        const bend = height * 0.62 * Math.cos(phase + x * 0.026 + t * 0.68)
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + w * 0.5, y + bend, x + w, y)
        c.quadraticCurveTo(x + w * 0.5, y + bend + (0.8 + height * 0.32) * (0.6 + glare), x, y)
        c.fill()
      }
    }
    c.globalAlpha = 1
    c.fillStyle = shadow
    c.fillRect(0, 0, W, H)
  }
}

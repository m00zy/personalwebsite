const palette = ['#ffdeb0', '#fff0cf', '#c7c8e7', '#e19d6d', '#ffebd9', '#b6c8fb']

export function createCity(canvas) {
  const c = canvas.getContext('2d')
  let layout, hovering, print, profiles, towers, windows
  function build(g) {
    const { W, H, X, referenceTop: Y, A, referenceHeight: B, mobile } = g
    let seed = 7537
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const color = () => palette[Math.floor(rand() * palette.length)]
    // In the reference frame the skyline meets the left edge at 44.3% and the right at 37.5%.
    const horizon = (x) => Y + B * (0.443 - 0.068 * Math.max(-0.35, Math.min(1.35, (x - X) / A)))
    const depth = H - horizon(W / 2)
    print = document.createElement('canvas')
    print.width = canvas.width
    print.height = canvas.height
    const p = print.getContext('2d')
    p.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    windows = []
    profiles = []
    towers = []
    function glow(x, y, w, h, tint) {
      p.save()
      p.translate(x, y)
      p.scale(w, h)
      const grad = p.createRadialGradient(0, 0, 0, 0, 0, 1)
      grad.addColorStop(0, tint)
      grad.addColorStop(1, tint.slice(0, 7) + '00')
      p.fillStyle = grad
      p.fillRect(-1, -1, 2, 2)
      p.restore()
    }
    function line(x, y, u, v, tint, width = 0.65, alpha = 1) {
      p.strokeStyle = tint
      p.lineWidth = width
      p.globalAlpha = alpha
      p.beginPath()
      p.moveTo(x, y)
      p.lineTo(u, v)
      p.stroke()
      p.globalAlpha = 1
    }
    const sky = p.createLinearGradient(0, 0, 0, H)
    for (const [stop, tint] of [
      [0, '#0c0e12'],
      [0.29, '#17191b'],
      [0.48, '#262527'],
      [0.61, '#171720'],
      [1, '#090b12'],
    ])
      sky.addColorStop(stop, tint)
    p.fillStyle = sky
    p.fillRect(0, 0, W, H)

    glow(W * 0.33, horizon(W * 0.33), W * 0.66, depth * 0.45, '#7a67932a')
    // Carry the dark, slightly olive sky above the print into the surrounding haze.
    const skyMatch = p.createLinearGradient(0, Y - B * 0.35, 0, Y + B * 0.46)
    for (const [t, shade] of [
      [0, '#13151800'],
      [0.43, '#141510'],
      [0.63, '#1c1d18'],
      [0.82, '#1e211e'],
      [1, '#31332c'],
    ])
      skyMatch.addColorStop(t, shade)
    p.fillStyle = skyMatch
    p.fillRect(0, 0, W, H)
    glow(X + A, Y, A * 0.66, B * 0.17, '#10110ccf')
    glow(X, Y, A * 0.61, B * 0.15, '#181914cf')
    for (let i = 0; i < W * 0.13; i++) {
      const x = rand() * W,
        y = rand() * horizon(x)
      p.fillStyle = rand() > 0.8 ? '#fff3d985' : '#d5d6eb38'
      p.fillRect(x, y, 0.8, 0.8)
    }
    // Continuous roof profiles. Heights are measured from the skyline
    // at the edge of the photograph, with room for taller crowns beyond it.
    const unit = Math.min(H / 790, W / 1050)
    const size = mobile ? Math.max(0.57, unit) : Math.max(0.62, unit)
    const clamp = (x) => Math.max(0, Math.min(1, x))
    const center = X + A / 2
    const landmarks = mobile
      ? [
          [X * 0.43, 38, 0.195, 'empire'],
          [X + A + (W - X - A) * 0.58, 33, 0.16, 'chrysler'],
        ]
      : [
          [W * 0.083, 39, 0.206, 'taper'],
          [W * 0.242, 58, 0.38, 'empire'],
          [W * 0.755, 51, 0.32, 'chrysler'],
          [W * 0.91, 25, 0.205, 'needle'],
        ]
    // Measured lines of light at the two edges of the Edge crop, from
    // distant shore to foreground. Each contour starts on its own storey.
    const seams = [
      [0.443, 0.489, 0.592, 0.666, 0.727, 0.843],
      [0.375, 0.423, 0.532, 0.638, 0.772, 0.865],
    ]
    const tones = ['#76778a', '#c1ad98', '#ffd59a', '#ceafa1', '#8e8998', '#aa917d']
    function rooftop(row) {
      const z = row / 5
      const tint = tones[row]
      const ink = ['#25252b', '#23232a', '#1c1e25', '#191b22', '#14161d', '#0f1219'][row]
      const span = (8 + z * 31) * size
      const roof = [],
        details = []
      const add = (x, y) => roof.push([x, y])
      const ribs = (x, y, bottom, opacity) => details.push([x, y, x, bottom, opacity])
      const accent = (x, y) => windows.push([x, y, 0.14 + rand() * 0.18, row])
      // Manhattan silhouettes, using setbacks, the Empire State mast,
      // and radiating arcs in the Chrysler crown.
      function landmark(x, w, base, h, style) {
        const cx = x + w / 2,
          top = base - h
        const step = (u, v) => add(x + w * u, base - v * h)
        if (style === 'chrysler') {
          step(0, 0.5)
          step(0.11, 0.5)
          step(0.11, 0.64)
          for (let i = 0; i <= 22; i++) {
            const t = i / 22
            step(0.11 + 0.78 * t, 0.64 + 0.205 * Math.sin(Math.PI * t) ** 0.72)
          }
          step(0.89, 0.5)
          step(1, 0.5)
          for (let i = 0; i < 6; i++) {
            const cy = top + h * (0.35 + i * 0.031)
            const r = w * (0.38 - i * 0.03)
            for (let k = 0; k < 20; k++) {
              const t = (k * Math.PI) / 20
              const v = ((k + 1) * Math.PI) / 20
              details.push([
                cx - r * Math.cos(t),
                cy - h * 0.165 * Math.sin(t),
                cx - r * Math.cos(v),
                cy - h * 0.165 * Math.sin(v),
                0.9,
              ])
            }
          }
        } else {
          const half =
            style === 'empire'
              ? [
                  [0, 0.21],
                  [0.06, 0.21],
                  [0.06, 0.34],
                  [0.13, 0.34],
                  [0.13, 0.67],
                  [0.19, 0.67],
                  [0.19, 0.725],
                  [0.25, 0.725],
                  [0.25, 0.78],
                  [0.36, 0.78],
                  [0.36, 0.817],
                  [0.435, 0.817],
                  [0.435, 0.894],
                ]
              : style === 'taper'
                ? [
                    [0, 0.1],
                    [0.04, 0.1],
                    [0.24, 0.84],
                    [0.4, 0.84],
                    [0.4, 0.866],
                  ]
                : [
                    [0, 0.77],
                    [0.12, 0.77],
                    [0.12, 0.83],
                    [0.24, 0.83],
                    [0.24, 0.9],
                  ]
          for (const [u, v] of half) step(u, v)
          for (const [u, v] of half.reverse()) step(1 - u, v)
          if (style === 'taper')
            details.push([x + w * 0.24, top + h * 0.16, x + w * 0.95, base - h * 0.1, 0.78])
          if (style === 'empire') {
            for (let n = 0; n < 5; n++)
              details.push([
                cx - w * 0.24,
                top + h * (0.235 + 0.011 * n),
                cx + w * 0.24,
                top + h * (0.235 + 0.011 * n),
                0.83,
              ])
          }
        }
        ribs(cx, top, top + 0.23 * h, 1)
        for (let i = -2; i <= 2; i++) {
          const rx = cx + w * 0.112 * i
          ribs(rx, base - h * (0.63 - 0.06 * Math.abs(i)), base, 0.57)
        }
        towers.push({ x: cx, w: w * 0.56, top: base - h * 0.62, base, row })
        accent(cx, top)
        details.push([cx, top, cx, top, 1])
      }
      const placed =
        row === 2
          ? landmarks.map(([x, w, h, kind]) => [x - (w * size) / 2, w * size, H * h, kind])
          : []
      let x = -span
      const baseline = (u) => horizon(u) + depth * [0.018, 0.101, 0.218, 0.347, 0.5, 0.67][row]
      while (x < W + span) {
        if (placed.length && x >= placed[0][0] - 0.1) {
          const [start, w, h, kind] = placed.shift()
          landmark(start, w, horizon(start) + depth * 0.15, h + depth * 0.15, kind)
          x = start + w
          continue
        }
        const w = Math.min(
          span * (0.45 + rand() * 1.2),
          placed.length ? placed[0][0] - x : Infinity,
        )
        const nearEdge = clamp((Math.abs(x + w / 2 - center) - A / 2) / (A * 0.24))
        const cap = mobile ? 1 : 1.28
        const rise = (0.28 + rand() ** 2 * 0.98) * (0.055 + 0.215 * z) * depth
        const cluster = 1 + 0.7 * Math.sin(x / (size * 47) + row) ** 8
        const outside = Math.max(0, X - x - w, x - X - A)
        const inside = Math.max(0, Math.min(x - X, X + A - x - w))
        const blend = clamp(Math.max(inside, outside) / Math.min(A * 0.22, W * 0.105))
        const seam = Y + B * seams[Number(x + w / 2 > center)][row]
        // Vary heights across depth planes. Leave an opening between the
        // two innermost towers so the horizon stays visible at both edges.
        const side = x < center ? X : W - X - A
        const distance = outside / side
        const clusterPeak = 0.55 + 0.45 * Math.sin(distance * 11 + row * 1.7) ** 2
        const tower =
          row > 0 && row < 5 && distance > 0.08 && rand() < [0, 0.36, 0.24, 0.31, 0.17][row]
        const lift = tower
          ? H * (0.12 + rand() ** 1.6 * 0.24) * clusterPeak * (mobile ? 0.55 : 1)
          : 0
        const natural = Math.max(
          mobile || (x + w > g.copyX && x < g.copyX + g.copyW)
            ? g.copyY + g.copyH + H * 0.05
            : H * 0.21,
          baseline(x) - rise * cluster * cap * (inside ? 0.65 : nearEdge) - lift,
        )
        const y = seam + (natural - seam) * blend
        const foot = baseline(x) + depth * 0.24
        const type = rand(),
          ledge = blend * Math.min(w * 0.16, rise * 0.15)
        if (tower) {
          const high = y - w * 0.21
          if (type < 0.32) {
            add(x, y)
            add(x + w, high)
          } else {
            add(x, y)
            add(x + w * 0.14, y)
            add(x + w * 0.14, high)
            add(x + w * 0.86, high)
            add(x + w * 0.86, y)
            add(x + w, y)
          }
          for (const d of [0.15, 0.25, 0.78, 0.86]) ribs(x + w * d, y, foot, 0.48)
          towers.push({ x: x + w / 2, w: w * 0.84, top: y, base: baseline(x), row })
          accent(x + w * 0.84, high)
        } else if (type < 0.35) {
          add(x, y + ledge)
          add(x + w * 0.16, y + ledge)
          add(x + w * 0.16, y)
          add(x + w * 0.84, y)
          add(x + w * 0.84, y + ledge)
          add(x + w, y + ledge)
        } else if (type < 0.52) {
          add(x, y)
          add(x + w * 0.38, y)
          add(x + w * 0.38, y - ledge)
          add(x + w * 0.68, y - ledge)
          add(x + w * 0.68, y)
          add(x + w, y)
        } else {
          add(x, y)
          add(x + w, y)
        }
        if (w > 9 && rand() < 0.32) {
          const mast = y - w * (0.22 + rand() * 0.6)
          ribs(x + w * 0.39, mast, y, 0.72)
          if (rand() < 0.48) accent(x + w * 0.39, mast)
        }
        if (w > 14 && rand() < 0.45) {
          for (let k = 1; k < 4; k++)
            ribs(x + (0.16 + 0.16 * k) * w, y + 2, foot, 0.11 + rand() * 0.26)
        }
        if (rand() < 0.55) ribs(x, y + ledge, foot, 0.23)
        x += w
      }
      // Keep actual travelled distance along steps, crowns and vertical faces.
      const path = new Path2D()
      const sky = new Path2D()
      let length = 0
      const stops = roof.map(([x, y], i) => {
        if (i) length += Math.hypot(x - roof[i - 1][0], y - roof[i - 1][1])
        path.lineTo(x, y)
        sky.lineTo(x, y)
        return { x, length }
      })
      sky.lineTo(W + span, 0)
      sky.lineTo(-span, 0)
      sky.closePath()
      profiles.push({ path, sky, stops, length, tint })
      p.beginPath()
      for (const [x, y] of roof) p.lineTo(x, y)
      p.lineTo(W + span, H)
      p.lineTo(-span, H)
      p.closePath()
      p.fillStyle = ink
      p.fill()
      // Draw only the contours and sparse construction lines within each layer.
      p.save()
      p.clip()
      for (const [x, y, u, v, alpha] of details) {
        if (x === u && y === v) continue
        line(x, y, u, v, tint, 0.66, alpha * 0.84)
      }
      for (let i = 1; i < roof.length; i++) {
        const [x, y] = roof[i - 1],
          [u, v] = roof[i]
        if (u - x < 4) continue
        if (rand() < 0.47) line(x, y + 3, u, v + 3, tint, 0.58, 0.41)
        // Fine illuminated strips just below some roof edges.
        if (rand() < 0.45) line(x, y + 1.7, u, v + 1.7, tint, 0.45 + rand() * 0.3, rand() * 0.3)
        for (let j = 0; j < (u - x) * 0.18; j++) {
          const a = x + rand() * (u - x),
            b = y + 2 + rand() * depth * 0.069
          if (rand() < 0.25) accent(a, b)
          line(a, b, a + rand() * 3, b, color(), 0.82, rand() * 0.6)
        }
      }
      // Break the distant illuminated bands into finer flecks as they
      // approach the photograph. Clip them to the current silhouette.
      for (let i = 0; i < W * (row === 0 ? 1.8 : 0.58); i++) {
        const x = rand() * W
        const distance = Math.max(0, Math.abs(x - center) - A / 2)
        if (distance > A * 0.72 || Math.abs(x - center) < A / 2) continue
        const strength = (1 - distance / (A * 0.72)) ** 2
        const y = Y + B * seams[Number(x > center)][row] + rand() ** 2 * B * 0.106
        line(
          x,
          y,
          x + rand() * size * 3,
          y,
          color(),
          0.45 + rand() * 0.85,
          strength * (0.18 + rand() * 0.82),
        )
      }
      p.restore()
      p.beginPath()
      for (const [x, y] of roof) p.lineTo(x, y)
      p.strokeStyle = tint
      p.lineWidth = row === 2 ? 1.15 : 0.8
      p.globalAlpha = row === 2 ? 0.98 : 0.78
      p.stroke()
      p.globalAlpha = 1
      for (const [x, y, u, v, alpha] of details) {
        if (y < v && y < baseline(x) - 10 && alpha >= 0.7) line(x, y, u, v, tint, 0.79, alpha)
        if (y === v && x === u) {
          glow(x, y, 7, 7, '#ffa14c88')
          p.fillStyle = '#ffd093'
          p.fillRect(x - 1, y - 1, 2, 2)
        }
      }
    }
    for (const x of [0, W]) glow(x, horizon(x), W * 0.39, depth * 0.65, '#fbac5827')
    for (let row = 0; row < 6; row++) rooftop(row)
    // Follow the observation deck rail on the left and bright roof
    // bands on the right with short tapered strokes.
    for (const [edge, dir, levels, tint] of [
      [X, -1, [0.84, 0.849, 0.97, 0.99], '#ffae5d'],
      [X + A, 1, [0.769, 0.78, 0.796, 0.864], '#dee6ff'],
    ]) {
      const reach = Math.min(A * 0.36, W * 0.14)
      for (const level of levels) {
        const slope = dir === 1 ? 0.08 : level < 0.9 ? -0.22 : 0.68
        const y = Y + B * level
        const stroke = p.createLinearGradient(edge, 0, edge + dir * reach, 0)
        stroke.addColorStop(0, tint)
        stroke.addColorStop(1, tint + '00')
        line(edge, y, edge + dir * reach, y + reach * slope, stroke, 1.3 * size)
      }
      glow(edge, Y + B * levels[0], reach * 0.77, reach * 0.33, tint + '3d')
    }
    const fadeStart = H * (mobile ? 0.64 : 0.69)
    const shade = p.createLinearGradient(0, fadeStart, 0, H)
    shade.addColorStop(0, '#0c0e1700')
    shade.addColorStop(mobile ? 0.39 : 0.72, mobile ? '#090b14ea' : '#090b14cf')
    shade.addColorStop(1, '#090b14')
    p.fillStyle = shade
    p.fillRect(0, fadeStart, W, H - fadeStart)
    layout = g
  }
  function render(g, px, py, waves, now) {
    if (
      !layout ||
      g.W !== layout.W ||
      g.H !== layout.H ||
      g.Y !== layout.Y ||
      g.A !== layout.A ||
      print.width !== canvas.width
    )
      build(g)
    const { W, H } = g
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    c.drawImage(print, 0, 0, W, H)
    const focus = hovering && { x: ((px + 1) * W) / 2, y: ((py + 1) * H) / 2 }
    const fade = Math.min(1, W / 700)
    // Draw from the foreground back, clipping to the open sky after each row.
    c.save()
    c.lineJoin = 'round'
    c.lineCap = 'round'
    for (let row = profiles.length - 1; row >= 0; row--) {
      const { path, sky, stops, length, tint } = profiles[row]
      const gold = row % 2 === 0
      const light = gold ? '#ffca80' : '#b8d6ff'
      function trace(at, span, alpha) {
        if (alpha <= 0 || at < -span || at > length + span) return
        c.setLineDash([span, length + span * 2])
        c.lineDashOffset = span / 2 - at
        for (const [weight, strength, color] of [
          [9, 0.08, light],
          [4, 0.25, light],
          [1.5, 1, gold ? '#fff1bc' : '#eef7ff'],
        ]) {
          c.lineWidth = weight
          c.strokeStyle = color
          c.globalAlpha = alpha * strength
          c.stroke(path)
        }
        c.setLineDash([])
      }
      // A ribbon of light rounds the corners of each roof in sequence.
      const cycle = (now / 62_500 + row * 0.271) % 1
      const lead = (gold ? cycle : 1 - cycle) * length
      if (row > 0 && row < 5) trace(lead, 66 * fade, 0.6)
      for (const wave of waves) {
        const age = (now - wave.start) / 1900
        const start = stops.find((s) => s.x >= wave.x)?.length ?? length
        const progress = Math.max(0, age - 0.08 - 0.025 * row)
        for (const d of [-1, 1])
          trace(
            start + d * length * progress * 1.35,
            103 * fade,
            Math.min(0.82, progress * 14, (1 - age) * 4),
          )
      }
      c.fillStyle = tint
      for (const [x, y, opacity, layer] of windows) {
        if (row !== layer || y > H * 0.84) continue
        c.globalAlpha = opacity
        c.fillRect(x - 1, y, 2, 0.85)
      }
      for (const tower of towers) {
        if (row !== tower.row) continue
        const { x, w, top, base } = tower
        const radius = Math.max(65, w * 3)
        const hover = focus
          ? Math.max(
              0,
              1 -
                Math.hypot(x - focus.x, Math.max(0, top - focus.y, focus.y - base) * 0.5) / radius,
            )
          : 0
        const floor = Math.max(3.4, w * 0.17)
        c.fillStyle = light
        for (let y = base - floor; y > top + 1; y -= floor) {
          const elevation = (base - y) / (base - top)
          const target = focus ? Math.max(0, Math.min(1, (base - focus.y) / (base - top))) : 0
          let strength = hover * (0.3 + 0.68 * Math.exp(-(((elevation - target) * 5) ** 2)))
          for (const wave of waves) {
            const t = (now - wave.start) / 1900 - (Math.abs(wave.x - x) / W) * 0.52
            strength = Math.max(strength, 1 - Math.abs(t - 0.24 * elevation) * 8)
          }
          if (strength <= 0.01) continue
          c.globalAlpha = strength * 0.72
          for (let col = -1; col <= 1; col++) {
            if (Math.sin(y * 24 + col * 7 + x) < -0.52) continue
            c.fillRect(x + (col * 0.31 - 0.1) * w, y, w * 0.2, 1.45)
          }
        }
      }
      c.clip(sky)
    }
    c.restore()
  }
  return {
    render,
    hover(active) {
      hovering = active
    },
  }
}

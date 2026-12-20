const { sin, cos, exp } = Math
// Shoreline samples use the original 1536 × 1443 crop starting 470 pixels down.
export function shore({ X, referenceTop: Y, A, referenceHeight: B, H }, x) {
  const left = x < X
  const d = Math.max(0, left ? X - x : x - X - A)
  const sea = Y + B * (left ? 0.488 : 0.499)
  return { sea, sand: sea + B * (left ? 0.041 : 0.064) + (H - sea) * 0.24 * (1 - exp(-d / B)), d }
}

export function drawPiha(c, g, px, py, waves, now) {
  const { W, H, X, referenceTop: Y, A, referenceHeight: B, mobile } = g
  let seed = 6511
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const skyEnd = Y + B * 0.5
  const sx = X + A * 0.973,
    sy = Y + B * 0.404
  function gradient(p, stops) {
    for (const [at, color] of stops) p.addColorStop(at, color)
    return p
  }
  function wash(x, y, w, h, color) {
    c.save()
    c.translate(x, y)
    c.scale(w, h)
    c.fillStyle = gradient(c.createRadialGradient(0, 0, 0, 0, 0, 1), [
      [0, color],
      [1, color.slice(0, 7) + '00'],
    ])
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  function stroke(color, width) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.fillStyle = gradient(c.createLinearGradient(0, 0, 0, skyEnd), [
    [0, '#7196bc'],
    [0.45, '#b4ccdb'],
    [0.8, '#f9e8c7'],
    [1, '#ffcb7b'],
  ])
  c.fillRect(0, 0, W, H)
  wash(sx, sy, B * 1.27, B, '#ffc260')
  // Long tapered strands of cirrus
  for (let i = 0; i < 14; i++) {
    const x0 = rand() * 1.45 - 0.55,
      y0 = rand() * 0.85,
      span = 0.18 + rand() * 0.65
    for (let j = 0; j < 7; j++) {
      c.beginPath()
      for (let k = 0; k <= 110; k++) {
        const t = k / 110,
          x = x0 + t * span + px * 0.014
        const y =
          y0 + 0.038 * sin(12 * x + i) + 0.009 * cos(31 * x) + 0.007 * j * sin(t * 3.14) + py * 0.01
        c.lineTo(x * W, y * skyEnd)
      }
      stroke('#fffaf026', 0.74)
    }
  }
  wash(sx, sy, 0.46 * B, 0.46 * B, '#ffe483')
  wash(sx, sy, 0.17 * B, 0.17 * B, '#fffec0')
  c.beginPath()
  c.arc(sx, sy, 0.051 * B, 0, Math.PI * 2)
  c.fillStyle = '#fffef3'
  c.fill()
  // Gulls above the headland
  for (const [a, b, size] of [
    [0.78, 0.42, 8],
    [0.82, 0.38, 5],
    [0.73, 0.44, 4],
    [0.69, 0.39, 5],
    [0.85, 0.46, 3],
  ]) {
    const x = (mobile ? W : X) * a + px * size,
      y = skyEnd * (mobile ? b + 0.24 : b) + py * size,
      r = mobile ? size * 0.45 : size
    c.beginPath()
    c.moveTo(x - r, y - r * 0.33)
    c.quadraticCurveTo(x - r * 0.3, y - r * 0.39, x, y)
    c.quadraticCurveTo(x + r * 0.4, y - r * 0.62, x + r, y - r * 0.6)
    stroke('#354756aa', r * 0.16)
  }
  // The frame lifts away in both directions. Continue the tide lines
  // under it, matching the small tilt of the photographed horizon.
  const seaLeft = shore(g, X - 1).sea
  const seaRight = shore(g, X + A).sea
  const startSeed = seed
  for (const section of ['middle', 'left', 'right']) {
    const left = section === 'left',
      middle = section === 'middle'
    const origin = left || middle ? X : X + A,
      sign = left ? -1 : 1,
      len = middle ? A : left ? X : W - origin
    const sea = left || middle ? seaLeft : seaRight
    const depth = H - sea
    c.save()
    c.beginPath()
    c.rect(left ? 0 : origin - 1, 0, len + 2, H)
    c.clip()
    if (middle) {
      const slope = (seaRight - seaLeft) / A
      c.transform(1, slope, 0, 1, 0, -X * slope)
    }
    function trace(fn, step = 3) {
      c.beginPath()
      for (let i = -1; i < len + step; i += step) {
        const x = origin + i * sign
        c.lineTo(x, fn(middle ? Math.min(i, A - i) : i, x))
      }
    }
    function fill(color) {
      c.lineTo(origin + sign * (len + 5), H)
      c.lineTo(origin - sign, H)
      c.fillStyle = color
      c.fill()
    }
    // Coastal bluffs receding into sea haze
    if (left || middle)
      for (let j = 0; j < 4; j++) {
        trace((d, x) => {
          // Continue the headland a short way past the left frame edge.
          const t = (X - x) / Math.max(X, B)
          const fall = middle ? Math.min(1, Math.max(0, (x - X) / (A * 0.09))) ** 2 : 0
          const profile =
            exp(-(((t - 0.095 - j * 0.056) / 0.095) ** 2)) * 0.063 +
            exp(-(((t - 0.95) / 0.16) ** 2)) * 0.105
          return (
            sea +
            fall * B * 0.06 -
            B *
              (1 - fall) *
              (0.005 +
                profile * (0.81 + 0.14 * sin(t * 47 + j) + 0.05 * cos(d * 0.48)) +
                0.016 * sin(t * 14 + j)) *
              (1 - j * 0.18) +
            j * 2
          )
        }, 1)
        stroke('#846c5977', 0.9)
        fill(['#b6866177', '#89726388', '#70655d88', '#52555dcc'][j])
      }
    c.fillStyle = gradient(c.createLinearGradient(0, sea, 0, sea + depth * 0.31), [
      [0, '#f7ca87'],
      [0.21, '#939598'],
      [0.7, '#7490a1'],
      [1, '#fae1ba'],
    ])
    c.fillRect(0, sea, W, depth)
    for (let j = 0; j < 55; j++) {
      const t = j / 55
      trace(
        (d) =>
          sea +
          depth * 0.34 * t ** 1.6 +
          (1 - exp(-d / 80)) *
            t *
            (3 * sin(d * 0.037 + t * 27 + px) + 1.6 * cos(d * 0.117 + t * 24) + rand() * 2),
      )
      stroke(j % 7 === 0 ? '#fffbec' : '#ffefd585', j % 7 === 0 ? 1.8 : 0.65)
    }
    for (let j = 0; j < len * 1.8; j++) {
      const x = origin + sign * len * rand(),
        y = sea + depth * 0.3 * rand()
      c.fillStyle = rand() > 0.28 ? '#fff8deac' : '#37405152'
      c.fillRect(x, y, 3 + rand() * 18, 0.4 + rand())
    }
    if (!left) wash(sx + px * 5, sea + 0.038 * B, B * 0.21, B * 0.16, '#fff795')
    // A tap sets off two short breakers. Travel in local shore coordinates
    // so the crests bend with the beach and thin out beside the photograph.
    const runup = new Float32Array(Math.ceil(len) + 3)
    if (!middle)
      for (const wave of waves) {
        if (wave.x < X !== left) continue
        const at = shore(g, wave.x)
        const start = (wave.y - at.sea) / (at.sand - at.sea)
        const age = (now - wave.start) / 1900
        const reach = Math.min(B * 0.39, len * 0.8)
        for (let j = 0; j < 2; j++) {
          const t = (age - j * 0.17) / 0.83
          if (t <= 0 || t >= 1) continue
          const span = reach * (0.36 + 0.64 * Math.sqrt(t))
          const power = (j ? 0.54 : 1) * Math.min(1, t * 10, (1 - t) * 4)
          const crest = new Path2D()
          const foam = new Path2D()
          const first = Math.max(0, Math.floor(sign * (wave.x - origin) - span))
          const last = Math.min(len, sign * (wave.x - origin) + span)
          for (let i = first; i <= last; i++) {
            const x = origin + i * sign
            const { sand } = shore(g, x)
            const u = (x - wave.x) / span
            const envelope = Math.max(0, 1 - u * u) ** 2 * Math.min(1, i / 15)
            const time = Math.max(0, t - 0.16 * u * u)
            // Wash up over the sand briefly, then drain back into the sea.
            const surge = sin(Math.PI * Math.max(0, (time - 0.38) / 0.62)) ** 2
            const lift = Math.min(10, (sand - sea) * 0.14) * surge * envelope * power
            runup[i] += lift
            const progress = Math.min(1, time / 0.69)
            const depth = start + (1 - start) * progress
            const chop = sin(i * 0.103 + t * 5) + 0.5 * cos(i * 0.38 - t * 6)
            const y = sea + (sand - sea) * depth + lift + chop * envelope * 1.15
            crest.lineTo(x, y)
            foam.lineTo(x, y - 2.3 * envelope + chop * 0.48)
          }
          for (const [color, width, opacity] of [
            ['#245868', 6, 0.38],
            ['#fff4cc', 3, 0.82],
            ['#ffffff', 1.2, 1],
          ]) {
            const band = gradient(c.createLinearGradient(wave.x - span, 0, wave.x + span, 0), [
              [0, color + '00'],
              [0.5, color],
              [1, color + '00'],
            ])
            c.globalAlpha = opacity * power
            c.strokeStyle = band
            c.lineWidth = width
            c.stroke(crest)
            if (width === 1.2) c.stroke(foam)
          }
          c.globalAlpha = 1
        }
      }
    trace((d, x) => {
      if (!middle) return shore(g, x).sand + Math.min(12, runup[d] || 0)
      const t = (x - X) / A
      return sea + B * (0.041 + 0.023 * t + 0.09 * sin(t * Math.PI))
    })
    stroke('#fff6e4', 3)
    fill('#f2cb92')
    c.restore()
    if (middle) seed = startSeed
  }
  {
    const len = W,
      depth = H - skyEnd
    function trace(fn) {
      c.beginPath()
      for (let x = 0; x < W + 3; x += 2) c.lineTo(x, fn(x))
    }
    function fill(color) {
      c.lineTo(W, H)
      c.lineTo(0, H)
      c.fillStyle = color
      c.fill()
    }
    // Each dune starts at the photographed strand and fans out into contour lines.
    for (let j = 0; j < 6; j++) {
      const edge = (x) => {
        const d = Math.max(0, X - x, x - X - A)
        if (x >= X && x <= X + A) {
          const t = (x - X) / A
          return (
            Y +
            B *
              (0.548 +
                0.034 * t +
                0.057 * j +
                (0.16 + 0.057 * j + 0.056 * sin(t * 7 + j)) * sin(t * Math.PI))
          )
        }
        const t = d / B,
          drift = 1 - exp(-t * 5)
        const u = t + px * 0.013 * drift
        return (
          shore(g, x).sand +
          B * (0.019 + 0.057 * j) +
          depth *
            drift *
            (0.036 +
              j * 0.057 +
              0.074 * sin(u * 5 + j * 1.8) +
              0.031 * cos(u * 11 + j) +
              py * 0.013)
        )
      }
      const ridge = (x) => {
        const t = (x - X) / A
        const weight =
          Math.max(0, Math.min(1, (j - 1) * 0.29)) * exp(-((Math.max(0, -t, t - 1) * 3) ** 2))
        const front =
          Y + B + depth * (0.045 * (j - 3) + 0.086 * sin(t * 5 + j) + 0.023 * cos(t * 13 + j))
        return edge(x) * (1 - weight) + front * weight
      }
      trace(ridge)
      fill(['#c49660', '#96734b', '#725c40', '#534939', '#77613d', '#443f37'][j])
      for (let k = 0; k < 32; k++) {
        trace(
          (d) =>
            ridge(d) +
            k * depth * (0.008 + 0.0026 * sin((d / B) * 9 + j + k * 0.08)) +
            0.7 * sin(d * 0.23 + k * 0.35),
        )
        stroke(k % 6 === 0 ? '#ffedb9ae' : '#ffdc8f67', k % 6 === 0 ? 1.2 : 0.7)
      }
      for (let k = 0; k < len * 0.46; k++) {
        const d = rand() * len,
          x = d,
          y = ridge(x) + rand() * 4
        const height = B * (0.009 + 0.033 * rand() ** 2) * (1 + 0.25 * sin(d * 0.1))
        c.beginPath()
        for (let n = 0; n < 8; n++) {
          const h = height * rand(),
            bend = h * (rand() * 1.5 - 0.55 + px * 0.36)
          c.moveTo(x, y)
          c.quadraticCurveTo(x + bend * 0.16, y - h * 0.8, x + bend, y - h)
        }
        stroke(k % 3 ? '#ffda8bc4' : '#765330a3', 0.65)
      }
    }
  }
  // The dunes continue under the frame and soften into the paper at the footer.
  c.fillStyle = gradient(c.createLinearGradient(0, skyEnd, 0, H), [
    [0, '#fff2db00'],
    [0.42, '#fff2db44'],
    [0.84, '#fff3dfec'],
    [1, '#fff7e9'],
  ])
  c.fillRect(0, skyEnd, W, H - skyEnd)
  if (mobile) {
    c.fillStyle = gradient(c.createLinearGradient(0, H * 0.4, 0, H), [
      [0, '#f5cf9300'],
      [0.21, '#f7d59ef5'],
      [0.55, '#fce5bc'],
      [1, '#fff7e9'],
    ])
    c.fillRect(0, H * 0.4, W, H * 0.6)
  }
}

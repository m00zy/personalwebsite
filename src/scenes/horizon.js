import { alpineFaces, glacialIce } from './alpine'
import { scenes } from './locations'
import { createIsland, waterline } from './island'
import { createForest } from './forest'
import { createCity } from './city'
import { drawPiha, shore } from './piha'

export function mountHorizon(page, navigate, unlock) {
  const coast = page.querySelector('#coast')
  const ctx = coast.getContext('2d')
  const atBeach = () => page.classList.contains('piha')
  const $ = (selector) => page.querySelector(selector)
  const canvas = $('#alpine'),
    c = canvas.getContext('2d')
  const cityCanvas = $('#city')
  const city = createCity(cityCanvas)
  const forestCanvas = $('#forest')
  const forest = createForest(forestCanvas)
  const atForest = () => page.classList.contains('forest')
  const islandCanvas = $('#island')
  const island = createIsland(islandCanvas)
  const atIsland = () => page.classList.contains('island')
  const ambient = () => atCity() || atForest() || atIsland()
  const layers = scenes.map(({ canvasId }) => $('#' + canvasId))
  const forestIndex = scenes.findIndex(({ id }) => id === 'forest')
  const photos = page.querySelectorAll('figure img')
  const atCity = () => page.classList.contains('nyc')
  const controller = new AbortController()
  function listen(target, type, handler, options = {}) {
    target.addEventListener(type, handler, { ...options, signal: controller.signal })
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let geom,
    pageBox = { left: 0, top: 0 },
    flight,
    frame,
    tx = 0,
    ty = 0,
    px = 0,
    py = 0
  const mix = (a, b, t) => a + (b - a) * t,
    clamp = (v) => Math.max(0, Math.min(1, v))
  const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
  let waves = [],
    now = 0
  const reflection = document.createElement('canvas'),
    mirror = reflection.getContext('2d')
  let grads = {}
  const grad = (key, make) => grads[key] || (grads[key] = make())
  function spline(arr, t) {
    let k = clamp(t) * (arr.length - 1),
      i = Math.floor(k),
      s = k - i
    const a = arr[Math.max(0, i - 1)],
      b = arr[i],
      d = arr[Math.min(arr.length - 1, i + 1)],
      e = arr[Math.min(arr.length - 1, i + 2)]
    return b + 0.5 * s * (d - a + s * (2 * a - 5 * b + 4 * d - e + s * (3 * (b - d) + e - a)))
  }
  const stills = []
  function resize() {
    grads = {}
    if (flight) {
      finishFlight()
      unlock()
    }
    measure()
    const { W, H } = geom
    const scale = Math.min(2, Math.max(1.25, devicePixelRatio || 1))
    for (const surface of [...layers, reflection]) {
      const width = Math.round(W * scale)
      const height = Math.round(H * scale)
      if (surface.width === width && surface.height === height) continue
      surface.width = width
      surface.height = height
      stills.length = 0
    }
    for (const context of [c, ctx])
      context.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    draw()
    resumeAmbient()
  }
  // Keep stable geometry for cached artwork when revisiting a scene.
  const layouts = []
  function measure() {
    const box = page.getBoundingClientRect()
    pageBox = { left: box.left, top: box.top }
    geom = readLayout(page, box)
  }
  function readLayout(root, box) {
    const pic = root.querySelector('figure').getBoundingClientRect()
    const W = box.width,
      H = box.height,
      X = pic.left - box.left,
      Y = pic.top - box.top,
      A = pic.width,
      B = pic.height
    // The ridge, shoreline and skyline samples use the original 1024 × 962 frame.
    // Translate its origin by the change in crop, keeping the actual frame
    // bounds separate for animation and hit testing.
    const index = Number(root.dataset.index)
    const referenceHeight = (A * 962) / 1024
    const originalOffset = (scenes[index].cropOffset ?? 0) * referenceHeight
    const sourceHeight = A * (scenes[index].id === 'alpine' ? 1021 / 1024 : 4 / 3)
    const anchor = parseFloat(getComputedStyle(photos[index]).objectPosition.split(' ')[1]) / 100
    const copy = root.querySelector('.copy')
    const next = {
      index,
      pixelRatio: devicePixelRatio,
      referenceHeight,
      referenceTop: Y + originalOffset - (sourceHeight - B) * anchor,
      W,
      H,
      X,
      Y,
      A,
      B,
      copyW: copy.offsetWidth,
      copyH: copy.offsetHeight,
      copyX: copy.getBoundingClientRect().left - box.left,
      copyBottom: copy.getBoundingClientRect().bottom - box.top,
      indents: [...root.querySelectorAll('h1 span:first-child, .copy p, .social')].map((el) => el.offsetLeft),
      copyY: copy.offsetTop,
      mobile: getComputedStyle(root).getPropertyValue('--stacked').trim() === '1',
    }
    const previous = layouts[index]
    layouts[index] =
      previous &&
      Object.keys(next).every((key) =>
        key === 'indents'
          ? next.indents.every((value, i) => value === previous.indents[i])
          : next[key] === previous[key],
      )
        ? previous
        : next
    return layouts[index]
  }
  // Edges are specified in coordinates of the rectangular crop. The first
  // sample of each curve touches a feature of the photograph at that edge.
  function atmosphere(W, H, X, Y, A, B, mobile, px, py) {
    const sea = Y + B * 0.698
    let seed = 2424
    const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    c.fillStyle = grad('sky:' + sea, () => {
      const sky = c.createLinearGradient(0, 0, 0, sea)
      sky.addColorStop(0, '#80b5ec')
      sky.addColorStop(0.34, '#c5e1fa')
      sky.addColorStop(0.88, '#f4fafc')
      return sky
    })
    c.fillRect(0, 0, W, sea)
    // Swept layers of high cloud, with thin trailing edges.
    for (let j = 0; j < 9; j++) {
      const a = rand() * 8,
        y0 = (j * 0.061 - 0.08) * sea
      const cloud = (t, k) =>
        y0 +
        sea *
          (0.06 * Math.sin(t * 6 + a) +
            0.019 * Math.cos(t * 17 + a) +
            0.007 * Math.sin(t * 37 + a) +
            0.014 * k +
            0.008 * k * Math.sin(t * 9 + a) +
            0.012 * py)
      for (let k = 0; k < 4; k++) {
        c.beginPath()
        for (let l = 0; l <= 120; l++) {
          let t = l / 120
          c.lineTo(t * W, cloud(t + px * 0.009, k))
        }
        c.strokeStyle = k === 0 ? '#ffffffcb' : '#ffffff7c'
        c.lineWidth = 0.8
        c.stroke()
        c.lineTo(W, sea)
        c.lineTo(0, sea)
        c.closePath()
        const veil = c.createLinearGradient(0, y0 - 0.055 * sea, 0, y0 + 0.19 * sea)
        veil.addColorStop(0, k === 0 ? '#ffffff66' : '#ffffff27')
        veil.addColorStop(1, '#ffffff00')
        c.fillStyle = veil
        c.fill()
      }
    }
    // A distant snowfield runs the full width, including behind the print.
    // Use the space between each frame edge and the viewport for the peaks.
    // The skyline descends back into the snow at the sides of the photograph.
    const leftPeaks = mobile
      ? [0.44, 0.4, 0.426, 0.369, 0.387, 0.333, 0.389, 0.418]
      : [
          0.246, 0.18, 0.211, 0.142, 0.238, 0.209, 0.26, 0.273, 0.248, 0.293, 0.317, 0.25, 0.28,
          0.226, 0.245, 0.177, 0.211, 0.151, 0.093, 0.155, 0.142, 0.193, 0.257,
        ]
    const rightPeaks = mobile
      ? [0.428, 0.416, 0.386, 0.389, 0.373]
      : [0.29, 0.23, 0.265, 0.211, 0.213, 0.174, 0.195, 0.168]
    const clearance = mobile ? Math.max(0, geom.copyBottom + 3 - H * 0.313) : 0
    const skyline = new Float32Array(Math.ceil(W) + 1)
    for (let i = 0; i < skyline.length; i++) {
      const across = (i - X) / A
      if (across >= 0 && across <= 1) {
        const ridge = spline([0.176, 0.103, 0.148, 0.065, 0.19, 0.126, 0.246], across)
        skyline[i] = Y + B * (ridge + 0.012 * Math.sin(across * 92) * Math.sin(across * Math.PI))
        continue
      }
      const left = i < X
      const side = left ? X : W - X - A
      const distance = left ? X - i : i - X - A
      const u = clamp(distance / Math.min(A * 0.22, side * (mobile ? 0.26 : 0.37)))
      const x = i / W + px * 0.004
      const t = (left ? i : distance) / side + px * 0.006
      const natural =
        H *
        (spline(left ? leftPeaks : rightPeaks, t) +
          0.006 * py +
          0.008 * Math.sin(160 * x) +
          0.005 * Math.cos(313 * x) +
          0.0035 * Math.sin(603 * x) +
          0.002 * Math.cos(1417 * x))
      const slope =
        Y +
        B * ((left ? 0.17 : 0.24) - 0.19 * u + 0.025 * Math.sin(11 * u) + 0.009 * Math.sin(47 * u))
      skyline[i] = mix(slope, natural + clearance, smooth(u))
    }
    c.save()
    c.beginPath()
    for (let i = 0; i <= W; i++) c.lineTo(i, skyline[i])
    c.strokeStyle = '#91b4d3'
    c.lineWidth = 1
    c.stroke()
    c.lineTo(W, sea)
    c.lineTo(0, sea)
    c.closePath()
    c.fillStyle = grad('wash:' + H + ':' + sea, () => {
      const wash = c.createLinearGradient(0, H * 0.13, 0, sea)
      wash.addColorStop(0, '#eef8ff')
      wash.addColorStop(0.48, '#b6d1e8')
      wash.addColorStop(1, '#eff7fb')
      return wash
    })
    c.fill()
    c.clip()
    c.globalAlpha = 0.6
    alpineFaces(c, skyline, W, H, rand)
    c.restore()
    // A pale wash in the sky behind the type.
    c.save()
    c.translate(W * 0.19, H * (mobile ? 0.21 : 0.35))
    c.scale(W * (mobile ? 1.1 : 0.43), H * (mobile ? 0.2 : 0.3))
    const clear = c.createRadialGradient(0, 0, 0.24, 0, 0, 1)
    clear.addColorStop(0, '#f5fafff5')
    clear.addColorStop(0.54, '#f5faffbf')
    clear.addColorStop(1, '#f5faff00')
    c.fillStyle = clear
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  function lake(W, H, X, Y, A, B, px, py) {
    const sy = Y + B * 0.698,
      deep = H - sy
    const d = canvas.width / W
    let seed = 9435
    const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    c.fillStyle = grad('water:' + sy + ':' + H, () => {
      const water = c.createLinearGradient(0, sy, 0, H)
      water.addColorStop(0, '#a7d2dd')
      water.addColorStop(0.58, '#c6e6ec')
      water.addColorStop(1, '#a4cbd8')
      return water
    })
    c.fillRect(0, sy, W, deep)
    const sample = Math.min(sy, deep * 1.05)
    mirror.clearRect(0, 0, reflection.width, Math.ceil(sample * d) + 2)
    mirror.drawImage(canvas, 0, (sy - sample) * d, W * d, sample * d, 0, 0, W * d, sample * d)
    c.save()
    for (let k = 0; k < deep; k += 1.6) {
      const t = k / deep,
        shift = (rand() - 0.5) * W * (0.005 + t * 0.085)
      c.globalAlpha = (0.59 - 0.47 * t) * (0.81 + 0.19 * rand())
      c.drawImage(reflection, 0, (sample * (1 - t) - 1) * d, W * d, 1.75 * d, shift, sy + k, W, 1.9)
    }
    c.restore()
    for (let k = 0; k < W * 0.95; k++) {
      const u = rand(),
        v = rand(),
        x = W * u,
        y = sy + deep * v ** 1.36
      c.beginPath()
      c.moveTo(x, y)
      const length = (0.003 + rand() ** 3 * 0.096) * W * (0.5 + v)
      c.lineTo(x + length, y + (rand() - 0.5) * 1.6)
      c.strokeStyle = k % 3 ? '#ffffff91' : '#699ead55'
      c.lineWidth = 0.36 + rand() * 1.27
      c.stroke()
    }
    glacialIce(c, W, sy, deep, geom.mobile, px, py)
    // Let the lake mist soften the ice and its reflections together.
    c.fillStyle = grad('haze:' + sy + ':' + H, () => {
      const haze = c.createLinearGradient(0, sy, 0, H)
      haze.addColorStop(0, '#c9ecf000')
      haze.addColorStop(0.46, '#dbf1f34a')
      haze.addColorStop(1, '#e4f4fc00')
      return haze
    })
    c.fillRect(0, sy, W, deep)
    // Low moraine contours frame the two bottom corners.
    for (let s of [-1, 1]) {
      const reach = (s < 0 ? 0.53 : 0.43) * W
      for (let k = 0; k < 33; k++) {
        c.beginPath()
        for (let i = 0; i <= 180; i++) {
          const u = i / 180,
            x = s < 0 ? u * reach : W - u * reach
          const y =
            sy +
            deep *
              ((s < 0 ? 0.51 : 0.39) +
                0.69 * u +
                0.018 * k +
                0.053 * Math.sin(u * 11 + s + k * 0.064) +
                0.017 * Math.cos(33 * u + s + k * 0.29) +
                0.005 * Math.sin(u * 91 + k * 0.38) +
                0.008 * Math.sin(u * 54 + k * 0.16) +
                0.004 * Math.sin(139 * u) +
                0.012 * py)
          c.lineTo(x, y)
        }
        c.lineTo(s < 0 ? reach : W - reach, H + 40)
        c.lineTo(s < 0 ? 0 : W, H + 40)
        c.closePath()
        c.fillStyle = k === 0 ? '#9ab8c9' : '#e0f1f61f'
        c.fill()
        c.strokeStyle = k % 6 ? '#eef8ffb0' : '#5d809593'
        c.lineWidth = k % 6 ? 0.6 : 1.15
        c.stroke()
      }
    }
    c.fillStyle = grad('base:' + sy + ':' + deep + ':' + H, () => {
      const base = c.createLinearGradient(0, sy + 0.42 * deep, 0, H)
      base.addColorStop(0, '#edf7fb00')
      base.addColorStop(0.76, '#edf7fbcc')
      base.addColorStop(1, '#edf7fb88')
      return base
    })
    c.fillRect(0, sy, W, deep)
  }

  let alpineSensitivity = 1
  function draw() {
    if (atIsland()) return island(geom, px, py, waves, now)
    if (atForest()) return forest(geom, px, py, waves, now)
    if (atCity()) return city.render(geom, px, py, waves, now)
    // Mount Cook and Piha retain their pixels until the camera or water moves.
    const last = stills[geom.index]
    if (!waves.length && last?.layout === geom && last.x === px && last.y === py) return
    stills[geom.index] = waves.length ? null : { layout: geom, x: px, y: py }
    if (atBeach()) return drawPiha(ctx, geom, px, py, waves, now)
    drawAlpine(px * alpineSensitivity, py * alpineSensitivity)
  }

  function drawAlpine(px, py) {
    const { W, H, X, referenceTop: Y, A, referenceHeight: B, mobile } = geom
    c.clearRect(0, 0, W, H)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    atmosphere(W, H, X, Y, A, B, mobile, px, py)
    function range(section) {
      const left = section === 'left',
        middle = section === 'middle'
      const dir = left ? -1 : 1
      const x0 = left || middle ? X : X + A
      const len = middle ? A : left ? X : W - X - A
      const taper = (t) => smooth(t * 12) * (middle ? smooth((1 - t) * 12) : 1)

      const width = clamp(W / 1450) * 0.25 + 0.75
      const steps = Math.max(150, Math.ceil(len / 1.7))
      const edge = (y) => Y + B * y
      const xAt = (t) => x0 + dir * t * len
      const variable = (t, h) =>
        Math.sin(t * 3.14) * (0.04 * py + 0.026 * px * Math.cos(t * 4 + h * 3))
      function curve(fn, color, weight = 1, fill = null, base = 0.702) {
        c.beginPath()
        for (let i = 0; i <= steps; i++) {
          const t = i / steps,
            x = xAt(t),
            y = edge(fn(t, i))
          if (!i) c.moveTo(x0 - dir * 1.5, y)
          c.lineTo(x, y)
        }
        if (color) {
          c.lineWidth = weight * width
          c.strokeStyle = color
          c.stroke()
        }
        if (fill) {
          c.lineTo(xAt(1), edge(base))
          c.lineTo(x0 - dir, edge(base))
          c.closePath()
          c.fillStyle = fill
          c.fill()
        }
      }
      function lakeLine(t) {
        return 0.692 + (left ? 0.017 : -0.006) * t + 0.003 * Math.sin(t * 6.28)
      }
      function rough(t) {
        return (
          Math.sin(32 * t) * 0.012 +
          Math.sin(76 * t) * 0.004 +
          Math.sin(140 * t) * 0.003 +
          Math.sin(t * 290) * 0.0016
        )
      }
      {
        const wide = middle || (left && !mobile)
        // Join the photographed ridge heights at both edges of the frame.
        const layers = middle
          ? [
              [0.216, 0.18, 0.29, 0.227, 0.145, 0.214, 0.297, 0.232, 0.349],
              [0.401, 0.32, 0.38, 0.345, 0.244, 0.294, 0.411, 0.366, 0.456],
              [0.503, 0.461, 0.557, 0.526, 0.487, 0.403, 0.468, 0.578],
              [0.605, 0.568, 0.604, 0.652, 0.643, 0.57, 0.623],
            ]
          : wide
            ? [
                [
                  0.216, 0.294, 0.39, 0.439, 0.52, 0.46, 0.591, 0.644, 0.616, 0.535, 0.577, 0.494,
                  0.449, 0.52, 0.424, 0.356,
                ],
                [
                  0.401, 0.422, 0.508, 0.546, 0.52, 0.601, 0.631, 0.66, 0.648, 0.614, 0.559, 0.602,
                  0.529, 0.51, 0.455,
                ],
                [
                  0.503, 0.55, 0.619, 0.6, 0.642, 0.675, 0.678, 0.67, 0.669, 0.644, 0.619, 0.626,
                  0.568, 0.553,
                ],
                [0.605, 0.619, 0.648, 0.689, 0.688, 0.699, 0.696, 0.68, 0.652, 0.639, 0.638],
              ]
            : left
              ? [
                  [0.216, 0.265, 0.363, 0.35, 0.298],
                  [0.401, 0.442, 0.423, 0.493, 0.456],
                  [0.503, 0.553, 0.597, 0.565],
                  [0.605, 0.635, 0.624, 0.608],
                ]
              : [
                  [0.349, 0.38, 0.352, 0.269, 0.22],
                  [0.456, 0.494, 0.473, 0.394, 0.329],
                  [0.578, 0.533, 0.474, 0.465],
                  [0.623, 0.626, 0.562, 0.53],
                ]
        const colors = ['#d9eaf5', '#bfd6e7', '#a1bcd0', '#799ab1']
        const edges = ['#a8c6dc', '#9dbbd3', '#86a8c0', '#7193ab']
        const horizon = (t) => (middle ? 0.692 : left ? lakeLine(t) : 0.692 + 0.017 * t)
        const end = horizon(1)

        let seed = left ? 635 : 125
        const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
        function jag(t, i) {
          const z = t * (wide ? 1 : 0.37)
          return (
            (0.011 * Math.sin(z * 92 + 7 * i) +
              0.006 * Math.sin(189 * z + i) +
              0.004 * Math.sin(353 * z + 13 * i) +
              0.003 * Math.sin(z * 551 + 8 * i) +
              0.002 * Math.sin(z * 1041)) *
            taper(t)
          )
        }
        {
          const far = middle
            ? layers[0]
            : wide
              ? [
                  0.216, 0.245, 0.34, 0.305, 0.36, 0.459, 0.411, 0.448, 0.491, 0.504, 0.455, 0.4,
                  0.419, 0.341, 0.258,
                ]
              : [layers[0][0], 0.274, 0.231, 0.304, 0.185]
          const distance = (t) => spline(far, t) + jag(t, 5) + variable(t, 1) * 0.22
          curve(distance, '#a5c2d8', 0.84, '#e4f0f9', 0.69)
          for (let k = 1; k < 5; k++)
            curve(
              (t) => distance(t) + 0.012 * k + 0.006 * Math.sin(t * 34 + k) * smooth(t * 7),
              '#ffffffbe',
              1,
            )
        }
        layers.forEach((line, i) => {
          function mountain(t) {
            const mod = wide ? rough(t + i) * 0.87 : rough(t * 0.36 + i) * 0.66
            return Math.min(
              horizon(t),
              spline(line, t) +
                jag(t, i) * (1 - i * 0.22) +
                mod * smooth(t * 8) * (middle ? smooth((1 - t) * 8) : 1) +
                variable(t, i) * (0.8 - i * 0.22),
            )
          }
          // The six contours and the outline share the same ridge samples.
          const ridge = new Float64Array(steps + 1)
          for (let k = 0; k <= steps; k++) ridge[k] = mountain(k / steps)
          c.beginPath()
          c.moveTo(x0 - dir, edge(ridge[0]))
          for (let k = 0; k <= steps; k++) c.lineTo(xAt(k / steps), edge(ridge[k]))
          c.lineTo(xAt(1), edge(end))
          for (let k = steps; k >= 0; k--) c.lineTo(xAt(k / steps), edge(horizon(k / steps)))
          c.lineTo(x0 - dir, edge(0.692))
          c.closePath()
          const grad = c.createLinearGradient(0, edge(0.21), 0, edge(0.708))
          grad.addColorStop(0, colors[i])
          grad.addColorStop(1, ['#eff6fb', '#dfedf6', '#c9dfec', '#a6c3d6'][i])
          c.fillStyle = grad
          c.fill()

          {
            c.save()
            c.clip()
            const snow = i < 2
            const count = Math.ceil(len / (mobile ? 8 : 12))
            // Draw branching snow gullies between sloping rocky faces.
            for (let j = -4; j < count + 4; j++) {
              const t = (j + random() * 0.53) / count,
                start = mountain(t)
              const slope = (mountain(t + 0.01) - mountain(t - 0.01)) * 12
              const span = (0.042 + 0.13 * random()) * (1 - 0.17 * i)
              const dx = ((0.15 + random() * 0.7 + slope) * span * B) / len
              const w = ((0.005 + random() * 0.032) * B) / len
              const pts = []
              for (let k = 0; k <= 14; k++) {
                const u = k / 14
                pts.push([
                  t + dx * u + ((random() - 0.5) * 0.011 * B) / len,
                  start + u * span - 0.006,
                ])
              }
              for (let flank of [-1, 1]) {
                c.beginPath()
                for (let k = 0; k <= 14; k++) {
                  const [x, y] = pts[k]
                  c.lineTo(xAt(x), edge(y))
                }
                for (let k = 14; k >= 0; k--) {
                  const [x, y] = pts[k]
                  c.lineTo(xAt(x + flank * w * (0.3 + random()) * (1 - k / 14)), edge(y))
                }
                c.fillStyle =
                  flank === 1
                    ? snow
                      ? '#6089aa35'
                      : '#375f7b26'
                    : i === 0
                      ? '#ffffffdd'
                      : i === 1
                        ? '#f5ffff9a'
                        : '#e4f4ff40'
                c.fill()
              }
            }
            for (let k = 1; k <= 6; k++) {
              curve(
                (t, sample) =>
                  ridge[sample] +
                  0.009 * k +
                  0.006 * k * Math.sin(t * (wide ? 26 : 7) + k * 0.08) * 0.64,
                k % 2 ? '#ffffff73' : '#416d923c',
                0.67,
              )
            }
            c.restore()
          }
          curve((_, sample) => ridge[sample], edges[i], i === 0 ? 1.05 : 1.23)
        })
      }
    }

    range('middle')
    range('left')
    range('right')
    lake(W, H, X, Y, A, B, px, py)
    c.save()
    c.beginPath()
    c.rect(0, Y + 0.695 * B, W, H)
    c.clip()
    for (const w of waves) {
      const age = (now - w.start) / 1900
      for (let i = 0; i < 6; i++) {
        const r = (1 - (1 - age) ** 2) * B * 0.67 - i * B * 0.044
        if (r <= 0) continue
        c.beginPath()
        c.ellipse(w.x, w.y, r, r * 0.16, 0, 0, 2 * Math.PI)
        c.strokeStyle = i % 2 ? '#528ea2' : '#ffffff'
        c.globalAlpha = (1 - age) ** 1.4 * (i % 2 ? 0.65 : 1)
        c.lineWidth = i % 2 ? 1.2 : 2.1
        c.stroke()
      }
    }
    c.restore()
    if (!mobile) {
      // Keep enough paper clear to read the name and links.
      const base = geom.copyBottom - 10
      c.save()
      c.translate(0.216 * W, base - 0.081 * H)
      c.scale(0.33 * W, 0.2 * H)
      const fog = c.createRadialGradient(0, 0, 0.38, 0, 0, 1)
      fog.addColorStop(0, '#f5faff')
      fog.addColorStop(0.23, '#f5faffdf')
      fog.addColorStop(1, '#f5faff00')
      c.fillStyle = fog
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
  }
  // Canvas measurements always use the resting layout. Animate the composited
  // layers independently so the terrain need not be regenerated on every frame.
  function finishFlight() {
    if (!flight) return
    for (const animation of flight) animation.cancel()
    flight = null
  }
  function changeScene() {
    const before = geom
    measure()
    waves = []
    city.hover(false)
    page.style.cursor = ''
    now = performance.now()
    draw()
    resumeAmbient()
    if (reduce.matches) return unlock()
    const { X, Y, W, H, A, copyX, copyY, copyW, copyH, mobile } = geom
    const dx = before.X + before.A / 2 - X - A / 2,
      dy = before.Y + before.B / 2 - Y - geom.B / 2
    const previous = scenes[before.index].id
    const cityFlight = previous === 'nyc' || atCity()
    const cityIsland = cityFlight && (previous === 'island' || atIsland())
    const coastCity = cityFlight && (previous === 'piha' || atBeach())
    const forestIsland = (atForest() && previous === 'island') || (atIsland() && previous === 'forest')
    const crossing = forestIsland || Math.abs(dx) > W * 0.2 || Math.abs(dy) > H * 0.15
    const arcHeight =
      cityIsland
        ? -H * 0.035
        : mobile && forestIsland
          ? H * 0.055
          : H * (crossing ? (mobile ? 0.04 : cityFlight ? 0.07 : H < 500 ? 0.105 : 0.155) : 0.025)
    const duration = 1220
    flight = []
    const animate = (el, frames, delay = 0, easing = 'cubic-bezier(.42,0,.18,1)', fill = 'backwards') => {
      flight.push(
        el.animate(frames, {
          duration: duration - delay,
          delay,
          fill,
          easing,
        }),
      )
    }
    // Both centers follow opposing arcs. The lateral offset grows with
    // clearance needed for the two elements to pass, then relaxes again.
    const copyPath = []
    // Ease the last few pixels to zero velocity, then hold the exact CSS
    // pose briefly so removing the animation cannot move the frame.
    const arc = Array.from({ length: 61 }, (_, k) => {
      const progress = k / 60
      const tail = clamp((k - 54) / 5)
      const t = progress <= 0.9 ? progress : 0.9 + 0.1 * (tail + tail * tail * (1 - tail))
      const height = t === 1 ? 0 : Math.sin(Math.PI * t)
      const bend = crossing ? 1 - (1 - height) ** (mobile ? 2.8 : 2.2) : 0
      const remaining = 1 - mix(t, smooth(t), 0.8)
      const x = dx * remaining
      const y = dy * remaining
      const textX = (before.copyX - copyX) * remaining
      const textY = (before.copyY - copyY) * remaining
      const textScale = mobile
        ? Math.min(0.63, (W * 0.51) / copyW)
        : Math.min(0.86, (H * 0.2) / copyH)
      // Both transitions next to Goat Island pass the photo on the right in portrait.
      const bow = W * height * (cityIsland ? -0.125 : coastCity ? 0.045 : 0)
      const textTrack = cityIsland || forestIsland ? 0.295 : 0.705
      const photoTrack = cityIsland || forestIsland ? 0.79 : 0.21
      const tx = mobile ? mix(textX, W * textTrack - copyX - copyW / 2, bend) : textX + bow
      const returning = forestIsland && !mobile
      const ty =
        mobile && forestIsland ? textY : textY - height * (returning ? -H * 0.135 : arcHeight)
      copyPath.push({
        translate: tx + 'px ' + ty + 'px',
        scale: String(mix(1, textScale, bend)),
      })
      const fx = mobile ? mix(x, W * photoTrack - X - A / 2, bend) : x - bow
      const fy = y + height * (returning ? -H * 0.16 : arcHeight)
      const ratio = mix(geom.B / A, before.B / before.A, remaining)
      const width = mix(A, before.A, remaining)
      const midWidth = mobile ? W * 0.33 : Math.min(width * 0.72, H * (returning ? 0.27 : 0.39))
      const scale = mix(width, midWidth, bend) / A
      const rotation =
        t === 1 ? 0 : Math.sin(t * Math.PI * 2) * (atBeach() ? -3 : 3) * (cityIsland || coastCity ? -1 : 1)
      return {
        height: A * ratio + 'px',
        transform: `translate(${fx}px, ${fy}px) translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
        boxShadow: `0 ${12 + 33 * height}px ${36 + 39 * height}px rgba(38,62,85,${9 / 255 + 0.18 * height})`,
      }
    })
    animate($('figure'), arc)
    if (atIsland())
      animate(
        $('.fiona'),
        [{ opacity: 0 }, { opacity: 0, offset: 0.68 }, { opacity: 1 }],
        0,
        'linear',
        'both',
      )
    else if ($('.fiona'))
      animate(
        $('.fiona'),
        [{ opacity: 1 }, { opacity: 0, offset: 0.28 }, { opacity: 0 }],
        0,
        'linear',
        'both',
      )
    // Use elapsed time here. The frame moves fastest at the apex, so its
    // easing would compress the dissolve into just a few frames.
    const top = Math.max(before.index, geom.index)
    const bottom = Math.min(before.index, geom.index)
    const end = geom.index === top ? 1 : 0
    const dissolve = 'cubic-bezier(.36,0,.28,1)'
    // Stack the two active photos and canvases in DOM order for a continuous dissolve.
    for (const group of [photos, layers]) {
      animate(group[bottom], [{ opacity: 1 }, { opacity: 1 }])
      animate(
        group[top],
        [{ opacity: 1 - end }, { opacity: end, offset: 0.95 }, { opacity: end }],
        0,
        dissolve,
      )
    }
    // Soften the overlapping silhouettes, then settle back into focus.
    const soft = 'blur(' + Math.min(10, geom.A * 0.023) + 'px)'
    animate(
      $('figure'),
      [
        { filter: 'blur(0px)', easing: 'ease-in-out' },
        { filter: soft, offset: 0.37, easing: 'ease-in-out' },
        { filter: 'blur(0px)', offset: 0.84 },
        { filter: 'blur(0px)' },
      ],
      0,
      'linear',
    )
    animate($('.copy'), copyPath)
    // The first letter tracks the heading's inset when a wider byline sets the column width.
    page.querySelectorAll('h1, .copy p, .social').forEach((el, i) => {
      animate(el, [
        { translate: before.indents[i] - geom.indents[i] + 'px' },
        { translate: '0px', offset: 0.98 },
        { translate: '0px' },
      ])
    })
    // Keep all three lines in sync while scaling the name letter by letter.
    const focus = [
      { opacity: 1, filter: 'blur(0px)', easing: 'ease-in-out' },
      {
        opacity: cityIsland || coastCity ? 0.48 : 0.12,
        filter: cityIsland || coastCity ? 'blur(0.035em)' : 'blur(0.065em)',
        offset: 0.4,
        easing: 'ease-in-out',
      },
      { opacity: 1, filter: 'blur(0px)', offset: 0.9 },
      { opacity: 1, filter: 'blur(0px)' },
    ]
    for (const line of page.querySelectorAll('.copy > *')) {
      animate(line, focus, 0, 'linear')
    }
    for (const part of page.querySelectorAll('h1 span, .copy p, .social')) {
      animate(
        part,
        [
          { scale: '1', easing: 'ease-in-out' },
          { scale: '0.6', offset: 0.4, easing: 'ease-in-out' },
          { scale: '1', offset: 0.94 },
          { scale: '1' },
        ],
        0,
        'linear',
      )
    }
    animate(
      $('.outgoing'),
      [{ opacity: 1 }, { opacity: 0, offset: 0.45 }, { opacity: 0 }],
      0,
      'ease-in-out',
    )
    animate(
      $('.caption:not(.outgoing)'),
      [{ opacity: 0 }, { opacity: 0, offset: 0.49 }, { opacity: 1 }],
      0,
      'ease-in-out',
    )
    for (const layer of [layers[bottom], layers[top]]) {
      animate(layer, [
        { filter: 'blur(0px)', scale: '1' },
        { filter: 'blur(14px)', scale: '1.09', offset: 0.5 },
        { filter: 'blur(0px)', scale: '1' },
      ])
    }
    const current = flight
    current[0].onfinish = () => {
      if (flight === current) {
        flight = null
        preparePhotos()
        unlock()
        cancelAnimationFrame(frame)
        tick()
      }
    }
  }
  const sceneObserver = new MutationObserver(changeScene)
  sceneObserver.observe(page, { attributeFilter: ['class'] })
  listen(window, 'keydown', (e) => {
    if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault()
      if (!e.repeat) navigate(e.key === 'ArrowRight' ? 1 : -1)
    }
  })
  let down
  listen(
    page,
    'touchstart',
    (e) => {
      if (flight) {
        down = null
        return
      }
      down = e.touches[0]
      tilt((down.clientX / innerWidth) * 2 - 1, (down.clientY / innerHeight) * 2 - 1)
    },
    { passive: true },
  )
  listen(
    page,
    'touchmove',
    (e) => {
      const u = e.touches[0]
      if (u) tilt((u.clientX / innerWidth) * 2 - 1, (u.clientY / innerHeight) * 2 - 1)
    },
    { passive: true },
  )
  listen(page, 'touchend', (e) => {
    const u = e.changedTouches[0]
    tilt(0, 0)
    if (down && Math.abs(u.clientX - down.clientX) > 65 && Math.abs(u.clientY - down.clientY) < 44)
      navigate(u.clientX < down.clientX ? 1 : -1)
    down = null
  })
  function tick() {
    if (flight && !ambient()) {
      frame = null
      return
    }
    // Cap the ambient loop while the pointer and camera are still.
    const time = performance.now()
    if (
      ambient() &&
      !reduce.matches &&
      !document.hidden &&
      !waves.length &&
      Math.abs(px - tx) + Math.abs(py - ty) < 0.012 &&
      time - now < 40
    ) {
      frame = requestAnimationFrame(tick)
      return
    }
    now = time
    waves = waves.filter((w) => now - w.start < 1900)
    frame = null
    px += (tx - px) * 0.12
    py += (ty - py) * 0.12
    draw()
    if (
      (ambient() && !reduce.matches && !document.hidden) ||
      waves.length ||
      Math.abs(px - tx) + Math.abs(py - ty) > 0.012
    )
      frame = requestAnimationFrame(tick)
  }
  function tilt(x, y, mouse = false) {
    if (reduce.matches) return
    alpineSensitivity = mouse ? 0.3 : 1
    tx = x
    ty = y
    if (!frame) frame = requestAnimationFrame(tick)
  }

  function interactionPoint(e) {
    if (flight) return null
    const { W, Y, B, X, A } = geom
    const x = e.clientX - pageBox.left,
      y = e.clientY - pageBox.top
    if (e.target.closest('button,a,footer')) return null
    if (atIsland())
      return !e.target.closest('figure,.copy') && y > waterline(geom, x)
        ? { x, y, start: performance.now() }
        : null
    if (atForest())
      return e.target.closest('figure,.copy') ? null : { x, y, start: performance.now() }
    if (atCity())
      return !e.target.closest('figure,.copy') ? { x, y, start: performance.now() } : null
    if (atBeach()) {
      if (x >= X && x <= X + A && y <= Y + B) return null
      const { sea, sand } = shore(geom, x)
      return y >= sea && y <= sand ? { x, y, start: performance.now() } : null
    }
    const { referenceTop: top, referenceHeight: height } = geom
    if (x >= X && x <= X + A && y <= Y + B) {
      if (y > top + height * 0.65 && y < top + height * 0.81 && x < X + A * 0.36)
        return { x: X - 3, y: top + height * 0.775, start: performance.now() }
      return null
    }
    if (y < top + height * 0.67 || y > geom.H * 0.92) return null
    return {
      x: Math.max(0, Math.min(W, x)),
      y: Math.max(top + height * 0.724, Math.min(geom.H * 0.91, y)),
      start: performance.now(),
    }
  }
  listen(page, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    page.style.cursor = interactionPoint(e) && !reduce.matches ? 'crosshair' : ''
    city.hover(atCity() && !reduce.matches && !e.target.closest('figure, .copy, footer'))
    tilt((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1, true)
  })
  listen(page, 'pointerdown', (e) => {
    const point = interactionPoint(e)
    if (!point || reduce.matches) return
    waves = [...waves.slice(-3), point]
    if (!frame) frame = requestAnimationFrame(tick)
  })
  listen(page, 'pointerleave', () => {
    city.hover(false)
    tilt(0, 0, true)
  })
  // Decode adjacent photos ahead of the next dissolve, outside its first frame.
  function preparePhotos() {
    for (const step of [-1, 1]) {
      const photo = photos[(geom.index + step + photos.length) % photos.length]
      photo.decode?.().catch(() => {}) // Normal image loading remains the fallback.
    }
  }
  // Build the expensive tree once while the landing scene is idle. Let CSS
  // resolve its responsive layout without changing the visible scene.
  function prepareForest() {
    if (controller.signal.aborted || document.hidden || flight || frame || layouts[forestIndex]) return
    const preview = page.cloneNode(false)
    preview.className = 'forest'
    preview.dataset.index = String(forestIndex)
    preview.setAttribute('aria-hidden', 'true')
    preview.style.cssText = 'position:absolute; inset:0; visibility:hidden; pointer-events:none'
    preview.append($('figure').cloneNode(false), $('.copy').cloneNode(true))
    page.after(preview)
    const layout = readLayout(preview, preview.getBoundingClientRect())
    preview.remove()
    forest(layout, 0, 0, [], performance.now())
  }
  function resumeAmbient() {
    if (ambient() && !frame && !document.hidden) frame = requestAnimationFrame(tick)
  }
  listen(document, 'visibilitychange', resumeAmbient)
  listen(reduce, 'change', resumeAmbient)
  listen(window, 'resize', resize)
  resize()
  preparePhotos()
  document.fonts.ready.then(() => {
    if (controller.signal.aborted) return
    resize()
    if (window.requestIdleCallback) window.requestIdleCallback(prepareForest)
    else window.setTimeout(prepareForest, 750)
  })
  return () => {
    finishFlight()
    sceneObserver.disconnect()
    controller.abort()
    cancelAnimationFrame(frame)
    page.style.cursor = ''
  }
}

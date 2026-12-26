// Research page, two figures from the on-device vision talk.
// Sources for every number are listed in frontend/FIGURES.md.
(() => {
  const { $, $$, still, clamp, put, attr, start } = Play

// ---- LPCV: one image through the looped ViT ----
function tile(root) {
  const el = Object.fromEntries($$('[data-el]', root).map(e => [e.dataset.el, e])), slide = $('input', root), stage = $('.stage', root)
  const at = Object.fromEntries($$('[data-at]', root).map(e => [e.dataset.at, e]))
  const pass = 'E1 E2 E3 A B C A B C X1 X2 X3'.split(' ')
  const PATH = { clear: ['in', ...pass, 'gate', 'label'], unclear: ['in', ...pass, 'gate', 'in', ...pass, 'label'] }
  let kind = 'clear', i = still.matches ? PATH.clear.length - 1 : 0, prev = i, timer = 0, spot = {}, flight
  const depth = q => q === 'C' ? 26 : 50
  const measure = () => {
    const o = stage.getBoundingClientRect(), y = el.track.offsetTop
    for (const q in at) { const r = at[q].getBoundingClientRect(); spot[q] = [r.left - o.left + r.width / 2, y] }
    const arc = (a, b) => `M${spot[a][0]} ${y + 9}Q${(spot[a][0] + spot[b][0]) / 2} ${y + 2 * depth(a)} ${spot[b][0]} ${y + 12}`
    el.arc1.setAttribute('d', arc('C', 'A')); el.arc2.setAttribute('d', arc('gate', 'in'))
  }
  const show = move => {
    const path = PATH[kind], p = path[i], second = i > 13 && kind === 'unclear', done = i === path.length - 1
    const run = second ? i - 14 : i, n = clamp(run, 0, 12)
    stage.classList.toggle('big', second); stage.classList.toggle('done', done)
    for (const q in at) at[q].classList.toggle('on', q === p)
    for (const q of 'ABC') attr(at[q], 'data-pass', n >= 'ABC'.indexOf(q) + 7 ? '2' : n >= 'ABC'.indexOf(q) + 4 ? '1' : '0')
    const [x, y] = spot[p], [px, py] = spot[path[prev]] || [x, y]
    flight?.cancel(); flight = null
    el.dot.style.transform = `translate(${x}px,${y}px)`
    if (move && !still.matches && prev !== i) flight = el.dot.animate([0, .2, .4, .6, .8, 1].map(t => ({ transform: `translate(${px + (x - px) * t}px,${py + (y - py) * t + (x < px ? depth(path[prev]) * 4 * t * (1 - t) : 0)}px)` })), { duration: 150, easing: 'linear' })
    put(el.size, second ? '224 px, 197 tokens' : '176 px, 122 tokens')
    put(el.count, `${n} of 12`)
    put(el.gate, i < 13 ? 'Sure?' : kind === 'clear' ? 'Yes' : 'No')
    const a = i >= 13, b = second && done
    put(el.energy, b ? '7.05 + 10.86 = 17.91 mJ' : a ? '7.05 mJ' : '0 mJ')
    el.e1.style.transform = `scaleX(${a ? 1 : 0})`; el.e2.style.transform = `scaleX(${b ? 1 : 0})`
    slide.max = path.length - 1; slide.value = i
    slide.setAttribute('aria-valuetext', p === 'in' ? `Image enters at ${second ? 224 : 176} pixels` : p === 'gate' ? `Confidence check: ${kind === 'clear' ? 'sure' : 'not sure'}` : p === 'label' ? 'Label' : `Block ${p}, ${n} of 12`)
    prev = i
  }
  const stop = () => { clearInterval(timer); timer = 0; el.run.textContent = 'Run' }
  const go = () => {
    if (timer) return stop()
    const last = PATH[kind].length - 1
    if (still.matches) { prev = i = last; return show() }
    if (i === last) { prev = i = 0; show() }
    el.run.textContent = 'Pause'
    timer = setInterval(() => { if (document.hidden) return stop(); i++; show(true); if (i >= PATH[kind].length - 1) stop() }, 170)
  }
  el.run.onclick = go
  slide.oninput = () => { stop(); i = +slide.value; show() }
  for (const b of $$('[data-kind]', root)) b.onclick = () => {
    stop(); kind = b.dataset.kind; prev = i = 0
    for (const q of $$('[data-kind]', root)) q.setAttribute('aria-pressed', q === b)
    show(); go()
  }
  new ResizeObserver(() => { measure(); prev = i; show() }).observe(stage)
  new IntersectionObserver(e => { if (!e[0].isIntersecting && timer) stop() }).observe(stage)
}

// ---- LPCV: which model keeps up with the camera ----
function rate(root) {
  const slide = $('input', root), table = $('table', root), el = Object.fromEntries($$('[data-el]', root).map(e => [e.dataset.el, e]))
  const RATES = [100, 125, 150, 175, 200, 250, 300, 350, 400, 450, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1521, 1600, 1700, 1800, 1900, 2000]
  const rows = [...table.tBodies[0].rows].map(r => [r, +r.dataset.ms, +r.dataset.mj, r.lastElementChild, ...$$('b', r)])
  const pos = (v, a, b) => clamp(Math.log(v / a) / Math.log(b / a), 0, 1) * 100
  const show = () => {
    const r = RATES[slide.value], ms = 1000 / r, mj = 11700 / r
    el.rate.textContent = r.toLocaleString('en-US'); el.ms.textContent = ms.toFixed(ms < 1 ? 3 : 2) + ' ms'; el.mj.textContent = mj.toFixed(1) + ' mJ'
    slide.setAttribute('aria-valuetext', `${r} images per second`)
    const T1 = `translateX(${pos(ms, .4, 12)}%)`, E1 = `translateX(${pos(mj, 3, 130)}%)`
    let ok = 0
    for (const [row, t, e, c, bt, be] of rows) {
      bt.style.transform = T1; be.style.transform = E1
      const slow = t > ms, hot = e > mj, s = slow ? hot ? 'Too slow, too much energy' : 'Too slow' : hot ? 'Too much energy' : 'Keeps up'
      if (!slow && !hot) ok++
      row.classList.toggle('slow', slow); row.classList.toggle('hot', hot)
      put(c, s)
    }
    el.sum.textContent = `${ok} of ${rows.length} keep up`
  }
  slide.oninput = show
  slide.max = RATES.length - 1; slide.value = RATES.indexOf(1521); show()
}

start('tile', tile)
start('rate', rate)
})()

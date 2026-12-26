// Shared by settle.js and vision.js: small helpers, and the code that starts a figure when it comes near the screen. No libraries.
const Play = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  const put = (e, s) => { if (e.textContent !== s) e.textContent = s }                // write only what changed
  const attr = (e, n, v) => { if (e.getAttribute(n) !== v) e.setAttribute(n, v) }
  const start = (id, run) => {
    const e = document.getElementById(id)
    if (e) new IntersectionObserver((list, o) => { if (list.some(v => v.isIntersecting)) { o.disconnect(); run(e); e.classList.add('live') } }, { rootMargin: '300px' }).observe(e)
  }
  return { $, $$, still, clamp, put, attr, start }
})()

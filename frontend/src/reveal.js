// The cover stays in the first viewport. Only the main homepage mounts it.
export function reveal() {
  const cover = document.querySelector('.iv-cover')
  if (!cover) return
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const scene = document.querySelector('.iv-scene')
  let tick = 0
  function paint() {
    tick = 0
    const progress = motion.matches
      ? 0
      : Math.max(
          0,
          Math.min(
            1,
            1 - scene.getBoundingClientRect().top / cover.offsetHeight,
          ),
        )
    cover.style.setProperty('--p', progress)
    scene.style.setProperty(
      '--edge',
      motion.matches ? '0px' : (1 - progress) * 6 + 'vw',
    )
  }
  function draw() {
    if (!tick) tick = requestAnimationFrame(paint)
  }
  paint()
  window.addEventListener('scroll', draw, { passive: true })
  window.addEventListener('resize', draw)
  motion.addEventListener('change', draw)
  return () => {
    cancelAnimationFrame(tick)
    window.removeEventListener('scroll', draw)
    window.removeEventListener('resize', draw)
    motion.removeEventListener('change', draw)
  }
}

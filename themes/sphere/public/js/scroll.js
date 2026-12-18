let scrollTicking = false

function applyScrollState() {
  const header = document.getElementById("header")
  if (!header) return
  header.classList.toggle("scrolled", window.scrollY > 0)
}

function onScroll() {
  if (scrollTicking) return
  scrollTicking = true
  requestAnimationFrame(() => {
    scrollTicking = false
    applyScrollState()
  })
}

document.addEventListener("scroll", onScroll, { passive: true })
window.addEventListener("resize", onScroll, { passive: true })
applyScrollState()

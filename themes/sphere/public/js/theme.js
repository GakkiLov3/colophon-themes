function changeTheme() {
  const element = document.documentElement
  const theme = element.classList.contains("dark") ? "light" : "dark"
  if (theme === "dark") element.classList.add("dark")
  else element.classList.remove("dark")
  element.style.colorScheme = theme
  try { localStorage.theme = theme } catch (e) {}
}

function preloadTheme() {
  let stored = null
  try { stored = localStorage.theme } catch (e) {}
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches
  const theme = stored === "light" || stored === "dark" ? stored : (systemDark ? "dark" : "light")
  const element = document.documentElement
  element.classList.toggle("dark", theme === "dark")
  element.style.colorScheme = theme
  return stored
}

function initializeThemeButtons() {
  const headerThemeButton = document.getElementById("header-theme-button")
  const drawerThemeButton = document.getElementById("drawer-theme-button")
  headerThemeButton?.addEventListener("click", changeTheme)
  drawerThemeButton?.addEventListener("click", changeTheme)
}

function handleSystemThemeChange(event) {
  let stored = null
  try { stored = localStorage.theme } catch (e) {}
  if (stored === "light" || stored === "dark") return
  const element = document.documentElement
  element.classList.toggle("dark", event.matches)
  element.style.colorScheme = event.matches ? "dark" : "light"
}

document.addEventListener("DOMContentLoaded", initializeThemeButtons)
document.addEventListener("astro:after-swap", initializeThemeButtons)
document.addEventListener("astro:after-swap", preloadTheme)
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", handleSystemThemeChange)
preloadTheme()

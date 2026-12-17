const THUMB_COLOR = '--johncrm-scrollbar-thumb'
const IDLE_MS = 700
const FADE_MS = 250

// Match the CRM's native scrollbars. Capture also covers non-bubbling scroll
// events from independently scrolling panels, textareas and newly opened dialogs.
export function installTransientScrollbars() {
  const active = new Map<HTMLElement, { timer: number; fade?: Animation }>()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  function onScroll(event: Event) {
    const element = event.target === document ? document.scrollingElement : event.target
    if (!(element instanceof HTMLElement)) return

    const state = active.get(element) ?? { timer: 0 }
    window.clearTimeout(state.timer)
    if (state.fade) {
      state.fade.onfinish = null
      state.fade.cancel()
      state.fade = undefined
    }
    element.toggleAttribute('data-scrollbar-active', true)
    active.set(element, state)

    state.timer = window.setTimeout(() => {
      // Animate only the registered color, preserving component transitions.
      const animate = element.isConnected && !reducedMotion.matches && typeof element.animate === 'function'
      const color = animate && getComputedStyle(element).getPropertyValue(THUMB_COLOR)
      element.removeAttribute('data-scrollbar-active')
      if (!color || color === 'transparent') {
        active.delete(element)
        return
      }
      state.fade = element.animate(
        [{ [THUMB_COLOR]: color }, { [THUMB_COLOR]: 'transparent' }],
        { duration: FADE_MS, easing: 'ease-out' },
      )
      state.fade.onfinish = () => active.delete(element)
    }, IDLE_MS)
  }

  document.addEventListener('scroll', onScroll, { capture: true, passive: true })
  return () => {
    document.removeEventListener('scroll', onScroll, true)
    for (const [element, state] of active) {
      window.clearTimeout(state.timer)
      state.fade?.cancel()
      element.removeAttribute('data-scrollbar-active')
    }
    active.clear()
  }
}

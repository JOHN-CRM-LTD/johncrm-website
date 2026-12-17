import React from 'react'
import ReactDOM from 'react-dom/client'
import { flushSync } from 'react-dom'
import App, { getBlurPageLoader } from './app/App'
import { installPageTransition } from './lib/pageTransition'
import { installTransientScrollbars } from './lib/transient-scrollbars'
import './styles/index.css'

const disposeScrollbars = installTransientScrollbars()
if (import.meta.hot) import.meta.hot.dispose(disposeScrollbars)

const transition = installPageTransition(path => Boolean(getBlurPageLoader(path)))
if (import.meta.hot) import.meta.hot.dispose(transition.dispose)

function mount(page: React.ReactElement) {
  const root = document.getElementById('root')!
  // The static hero may already be mid-animation. Keep its timeline when
  // React replaces it, so the heading and photo don't disappear and restart.
  const heroAnimations = () =>
    root.querySelector('.industry-hero, .sv-hero')?.getAnimations({ subtree: true }) ?? []
  const started = heroAnimations()[0]?.startTime
  flushSync(() => {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>{page}</React.StrictMode>,
    )
  })
  if (started != null) {
    for (const animation of heroAnimations()) animation.startTime = started
  }
}

const loadPage = getBlurPageLoader(location.pathname)
if (loadPage) {
  void loadPage().then(page => {
    mount(page)
    transition.ready()
  }, error => {
    // Keep the static document usable if the page bundle is unavailable.
    transition.ready()
    console.error('Could not load the interactive page', error)
  })
} else {
  mount(<App />)
}

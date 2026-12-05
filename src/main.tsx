import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'

// Fonts: self-hosted variable fonts, latin subset only (the browser downloads just the ranges it needs)
import '@fontsource-variable/mona-sans/wght.css'
import '@fontsource-variable/geist-mono/wght.css'

// Lucent material first, then the site's own CSS (which overrides tokens and adds FORGEI components)
import './lucent/lucent.css'
import './index.css'
import './neumorphism.css'
import './fx.css'
import './pages.css'
import './mobile.css'

// Lucent runtime: light bus, bloom, afterglow, lamp, tier watcher (attaches window.Lucent)
import './lucent/lucent.js'
import { tuneLucent } from './lib/lucent-tuning'
import { initButtonSparks } from './lib/button-sparks'
import { initReveal } from './lib/reveal'

tuneLucent()
initButtonSparks()
initReveal()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

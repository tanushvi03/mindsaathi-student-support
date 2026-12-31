import React from 'react'
import ReactDOM from 'react-dom/client'
// Fonts are bundled, so no request goes to a font service. Both include Hindi letters.
import '@fontsource/anek-devanagari/700.css'
import '@fontsource/mukta/400.css'
import '@fontsource/mukta/600.css'
import '@fontsource/mukta/700.css'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

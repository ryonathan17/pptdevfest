import './polyfills'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { registerOffline } from './app/offline'
import './index.css'

registerOffline()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

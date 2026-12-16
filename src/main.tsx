import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// point d'entrée : react prend la div #root et affiche App
createRoot(document.getElementById('root')!).render(
  // strictmode = en dev il relance les rendus 2 fois pour trouver les bugs
  <StrictMode>
    <App />
  </StrictMode>,
)

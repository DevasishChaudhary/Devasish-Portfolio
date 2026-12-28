import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { ThemeProvider } from 'next-themes'
import App from './App.tsx'

// Note: this portfolio is a single-page site (all navigation is hash-based),
// so no client-side router is needed. react-router's BrowserRouter used to
// wrap <App /> here but rendered no routes — removing it drops ~42 kB from
// the initial bundle without changing any behavior.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider attribute="class" defaultTheme="dark">
      <App />
    </ThemeProvider>
  </StrictMode>,
)

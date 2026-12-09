import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// Code-highlight colours. Imported here (not only in MarkdownRenderer) so they
// always land in the main CSS bundle that the static /blog pages link to.
import 'highlight.js/styles/atom-one-dark.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

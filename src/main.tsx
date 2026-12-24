import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/index.css'
import { App } from './App'
import { auth } from './auth/localAuth'
import { AuthExperience } from './auth/AuthExperience'
import { initializeTheme } from './theme/theme'
import './theme/theme.css'

initializeTheme()
const root = createRoot(document.getElementById('root')!)
window.addEventListener('storage', event => {
  if (event.key === 'unrack-session-change') window.location.assign('/')
})
async function start() {
  const initial = await auth.restore()
  root.render(<StrictMode><BrowserRouter><AuthExperience initial={initial}><App /></AuthExperience></BrowserRouter></StrictMode>)
}
void start().catch(() => root.render(<main><h1>Unable to open local storage</h1><p>Check browser storage permissions and refresh.</p></main>))

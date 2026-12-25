import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope/index.css'
import './index.css'
import './stores.css'
import './ivory.css'
const token = new URLSearchParams(location.search).get('dish')
const path = location.pathname.replace(/\/+$/, '')
const slug = path.match(/^\/store\/([^/]+)$/)?.[1]
const App = token
  ? (await import('./Spin')).Dish
  : slug || path === '/stores'
    ? (await import('./Stores')).default
    : (await import('./App.jsx')).default
createRoot(document.getElementById('root')).render(
  <App token={token} slug={slug} />,
)

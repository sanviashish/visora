import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope/index.css'
import './index.css'
const token = new URLSearchParams(location.search).get('dish')
const App = token
  ? (await import('./Spin')).Dish
  : (await import('./App.jsx')).default

createRoot(document.getElementById('root')).render(<App token={token} />)

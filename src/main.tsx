import { three } from './three/load'
void three()
import { createRoot } from 'react-dom/client'
import '@fontsource/marhey/arabic-500.css'
import '@fontsource/marhey/arabic-700.css'
import '@fontsource/marhey/latin-500.css'
import '@fontsource/marhey/latin-700.css'
import '@fontsource/rakkas/arabic-400.css'
import '@fontsource/rakkas/latin-400.css'
import '@fontsource/aref-ruqaa/arabic-700.css'
import '@fontsource/aref-ruqaa/latin-700.css'
import '@fontsource/lalezar/arabic-400.css'
import '@fontsource/lalezar/latin-400.css'
import '@fontsource/lemonada/arabic-600.css'
import '@fontsource/lemonada/latin-600.css'
import './style.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)

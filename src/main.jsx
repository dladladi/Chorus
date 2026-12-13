import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AudioEngineProvider } from './components/ui/audio-engine-provider.jsx'

createRoot(document.getElementById('root')).render(
    <StrictMode>
      <AudioEngineProvider>
        <App />
      </AudioEngineProvider>
    </StrictMode>,
)

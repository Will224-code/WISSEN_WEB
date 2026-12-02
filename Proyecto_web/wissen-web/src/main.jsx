import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base/00-variables.css'
import './styles/base/01-base.css'
import './styles/base/02-estructura.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>,
)

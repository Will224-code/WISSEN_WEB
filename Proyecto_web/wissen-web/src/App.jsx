import { BrowserRouter } from 'react-router-dom'
import ComponenteLimiteError from './components/estructura/ComponenteLimiteError'
import { AuthProvider } from './context/AuthContext'
import AppRutas from './routes/AppRutas'

export default function App() {
    return (
        <ComponenteLimiteError>
            <BrowserRouter>
                <AuthProvider>
                    <AppRutas />
                </AuthProvider>
            </BrowserRouter>
        </ComponenteLimiteError>
    )
}

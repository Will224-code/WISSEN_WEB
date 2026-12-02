import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AppRutas from './routes/AppRutas'

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRutas />
            </AuthProvider>
        </BrowserRouter>
    )
}

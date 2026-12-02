import '../../styles/piezas/hoja.css'

// Hoja de cuaderno cuadriculada con margen rojo (.hoja del boceto).
export default function Hoja({ className = '', children }) {
    return <div className={['hoja', className].filter(Boolean).join(' ')}>{children}</div>
}

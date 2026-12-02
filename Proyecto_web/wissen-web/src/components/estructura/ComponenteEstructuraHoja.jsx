import '../../styles/componentes/estructura/hoja.css'

// Hoja de cuaderno cuadriculada con margen rojo (.hoja del boceto).
export default function ComponenteEstructuraHoja({ className = '', children }) {
    return <div className={['hoja', className].filter(Boolean).join(' ')}>{children}</div>
}

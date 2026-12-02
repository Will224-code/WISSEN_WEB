import '../styles/piezas/tarjeta.css'

export default function Tarjeta({ como: Etiqueta = 'div', className = '', children, ...resto }) {
    return (
        <Etiqueta className={['tarjeta', className].filter(Boolean).join(' ')} {...resto}>
            {children}
        </Etiqueta>
    )
}

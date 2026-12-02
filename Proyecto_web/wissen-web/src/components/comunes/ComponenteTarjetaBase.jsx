import '../../styles/componentes/comunes/elementos-basicos.css'

export default function ComponenteTarjetaBase({ como: Etiqueta = 'div', className = '', children, ...resto }) {
    return (
        <Etiqueta className={['tarjeta', className].filter(Boolean).join(' ')} {...resto}>
            {children}
        </Etiqueta>
    )
}

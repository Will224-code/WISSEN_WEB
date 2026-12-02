import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/comunes/elementos-basicos.css'

export default function ComponenteTarjetaBase({ como: Etiqueta = 'div', className = '', children, ...resto }) {
    return (
        <Etiqueta className={armarClases(['tarjeta', className])} {...resto}>
            {children}
        </Etiqueta>
    )
}

import { formatearPrecio } from '../lib/formatoPrecio'
import '../styles/componentes/comunes/dato-contacto.css'

// Precio encerrado en un círculo rojo (como en el detalle del boceto).
// tamano: normal | chico
export default function ComponenteDatoPrecio({ valor, tamano = 'normal', className = '' }) {
    const texto = formatearPrecio(valor)
    if (!texto) return null

    const clases = ['precio', tamano !== 'normal' && `precio--${tamano}`, className]
        .filter(Boolean)
        .join(' ')

    return <span className={clases}>{texto}</span>
}

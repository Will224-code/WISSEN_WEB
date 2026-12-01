import Icono from './Icono'
import '../styles/piezas/etiqueta.css'

// Dato corto, como el «chip» del boceto.
// variante: categoria (con ícono de etiqueta) | tipo (Producto / Servicio)
// menta: fondo menta (la categoría en la credencial del negocio)
export default function Etiqueta({ variante = 'tipo', menta = false, className = '', children }) {
  const clases = ['etiqueta', `etiqueta--${variante}`, menta && 'etiqueta--menta', className]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={clases}>
      {variante === 'categoria' && <Icono nombre="etiqueta" tamano="chico" />}
      {children}
    </span>
  )
}

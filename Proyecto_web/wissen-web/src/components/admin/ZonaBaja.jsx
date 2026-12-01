import Boton from '../Boton'
import '../../styles/piezas/admin/zona-baja.css'

// Recuadro rojo con el botón «Eliminar» para las páginas de detalle del administrador.
export default function ZonaBaja({ titulo, texto, textoBoton = 'Eliminar', alPulsar }) {
  return (
    <section className="zona-baja">
      <div>
        <h2 className="zona-baja__titulo">{titulo}</h2>
        {texto && <p className="zona-baja__texto">{texto}</p>}
      </div>
      <Boton variante="peligro" onClick={alPulsar}>
        {textoBoton}
      </Boton>
    </section>
  )
}

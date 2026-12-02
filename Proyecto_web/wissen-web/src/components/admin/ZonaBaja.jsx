import Boton from '../Boton'
import Icono from '../Icono'
import '../../styles/piezas/admin/zona-baja.css'

// Recuadro rojo punteado «Zona de baja» con el botón de eliminar (.danger del boceto).
// texto: lo que se borra junto con el elemento · textoBoton: «Eliminar publicación», «Eliminar negocio»…
export default function ZonaBaja({ texto, textoBoton, alPulsar }) {
    return (
        <section className="zona-baja">
            <div>
                <b className="zona-baja__titulo">Zona de baja</b>
                {texto && <div className="zona-baja__texto">{texto}</div>}
            </div>
            <Boton variante="peligro" chico onClick={alPulsar}>
                <Icono nombre="basura" /> {textoBoton}
            </Boton>
        </section>
    )
}

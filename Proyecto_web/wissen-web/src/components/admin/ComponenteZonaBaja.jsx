import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/admin/bloques-admin.css'

// Recuadro rojo punteado «Zona de baja» con el botón de eliminar (.danger del boceto).
// texto: lo que se borra junto con el elemento · textoBoton: «Eliminar publicación», «Eliminar negocio»…
export default function ComponenteZonaBaja({ texto, textoBoton, alPulsar }) {
    return (
        <section className="zona-baja">
            <div>
                <b className="zona-baja__titulo">Zona de baja</b>
                {texto && <div className="zona-baja__texto">{texto}</div>}
            </div>
            <ComponenteBotonGeneral variante="peligro" chico onClick={alPulsar}>
                <ComponenteIconoSimbolo nombre="basura" /> {textoBoton}
            </ComponenteBotonGeneral>
        </section>
    )
}

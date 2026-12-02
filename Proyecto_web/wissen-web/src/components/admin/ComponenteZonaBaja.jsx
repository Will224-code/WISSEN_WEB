import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/admin/bloques-admin.css'

// Recuadro rojo punteado con el botón de eliminar. texto dice qué más se borra.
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

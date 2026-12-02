import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../../styles/componentes/comunes/cargando.css'

// Cubre el contenido de su contenedor (que debe tener position: relative).
// pantalla: cubre toda la ventana del navegador.
export default function ComponenteIndicadorCargando({ pantalla = false, texto = 'Cargando…' }) {
    return (
        <div className={['cargando', pantalla && 'cargando--pantalla'].filter(Boolean).join(' ')} role="status">
            <div className="cargando__contenido">
                <ComponenteIconoSimbolo nombre="cargando" tamano="grande" className="cargando__icono" />
                {texto}
            </div>
        </div>
    )
}

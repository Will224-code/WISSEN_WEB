import { Link } from 'react-router-dom'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/estructura/encabezado-seccion.css'

// Migas de pan: Catálogo › Brownies.
// pasos: [{ etiqueta, a }] · el último (sin `a`) es la página actual
export default function ComponenteMenuRuta({ pasos = [], className = '' }) {
    return (
        <nav className={['ruta', className].filter(Boolean).join(' ')} aria-label="Ruta">
            {pasos.map((paso, i) => (
                <span key={paso.etiqueta + i} className="ruta__paso">
                    {i > 0 && <ComponenteIconoSimbolo nombre="siguiente" tamano="chico" className="ruta__separador" />}
                    {paso.a ? (
                        <Link className="ruta__enlace" to={paso.a}>
                            {paso.etiqueta}
                        </Link>
                    ) : (
                        <b aria-current="page">{paso.etiqueta}</b>
                    )}
                </span>
            ))}
        </nav>
    )
}

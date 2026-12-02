import { Link } from 'react-router-dom'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/estructura/encabezado-seccion.css'

// Migas de pan: Catálogo › Brownies. El último paso no lleva enlace.
export default function ComponenteMenuRuta({ pasos = [], className = '' }) {
    return (
        <nav className={armarClases(['ruta', className])} aria-label="Ruta">
            {pasos.map((paso, posicion) => (
                <span key={paso.etiqueta + posicion} className="ruta__paso">
                    {posicion > 0 && (
                        <ComponenteIconoSimbolo nombre="siguiente" tamano="chico" className="ruta__separador" />
                    )}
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

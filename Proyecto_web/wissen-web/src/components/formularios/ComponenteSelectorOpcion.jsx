import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/formularios/opcion.css'

// Opción de una lista de elección única, un radio con aspecto de ficha.
export default function ComponenteSelectorOpcion({ nombre, valor, marcada, alCambiar, children }) {
    return (
        <label className={armarClases(['opcion', marcada && 'es-marcada'])}>
            <input
                className="opcion__radio"
                type="radio"
                name={nombre}
                value={valor}
                checked={marcada}
                onChange={() => alCambiar?.(valor)}
            />
            <span className="opcion__punto" aria-hidden="true" />
            <span className="opcion__texto">{children}</span>
        </label>
    )
}

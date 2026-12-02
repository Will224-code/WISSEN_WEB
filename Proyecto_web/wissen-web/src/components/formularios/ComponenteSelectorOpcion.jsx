import '../../styles/componentes/formularios/opcion.css'

// Opción de una lista de elección única (radio con aspecto de ficha).
// nombre: grupo · valor · marcada · alCambiar(valor)
export default function ComponenteSelectorOpcion({ nombre, valor, marcada, alCambiar, children }) {
    return (
        <label className={['opcion', marcada && 'es-marcada'].filter(Boolean).join(' ')}>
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

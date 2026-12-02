import '../styles/componentes/formularios/campo.css'

// «Ordenar por: Más recientes / Más antiguos».
// valor: 'recientes' | 'antiguos' · alCambiar(valor)
export default function ComponenteSelectorOrden({ valor = 'recientes', alCambiar }) {
    return (
        <label className="ordenar">
            Ordenar por
            <select className="ordenar__lista" value={valor} onChange={(evento) => alCambiar?.(evento.target.value)}>
                <option value="recientes">Más recientes</option>
                <option value="antiguos">Más antiguos</option>
            </select>
        </label>
    )
}

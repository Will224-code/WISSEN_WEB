import '../../styles/componentes/reportes/grafica-barras.css'

// Barras horizontales: una por fila, con su nombre y su valor. filas = [{ id, nombre, valor }].
// La más larga ocupa todo el ancho y las demás se miden contra ella.
export default function ComponenteGraficaBarras({ filas = [] }) {
    const maximo = Math.max(1, ...filas.map((fila) => fila.valor))

    return (
        <div className="grafica-barras">
            {filas.map((fila) => (
                <div key={fila.id} className="grafica-barras__fila">
                    <div className="grafica-barras__nombre" title={fila.nombre}>
                        {fila.nombre}
                    </div>
                    <div className="grafica-barras__pista">
                        <div
                            className="grafica-barras__relleno"
                            style={{ width: `${Math.round((fila.valor / maximo) * 100)}%` }}
                        />
                    </div>
                    <div className="grafica-barras__valor">{fila.valor}</div>
                </div>
            ))}
        </div>
    )
}

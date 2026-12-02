import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/reportes/indicadores-reporte.css'

// Las cuatro cifras del reporte. totales es lo que devuelve sumarTotales:
// { vistas, clics, promedio (o null), comentarios }
export default function ComponenteIndicadoresReporte({ totales }) {
    const indicadores = [
        { icono: 'ver', etiqueta: 'Vistas', valor: totales.vistas },
        { icono: 'telefono', etiqueta: 'Clics en WhatsApp', valor: totales.clics },
        {
            icono: 'estrella',
            etiqueta: 'Calificación promedio',
            valor: totales.promedio === null ? '—' : totales.promedio.toFixed(1),
        },
        { icono: 'mensaje', etiqueta: 'Comentarios nuevos', valor: totales.comentarios },
    ]

    return (
        <div className="indicadores-reporte">
            {indicadores.map((indicador) => (
                <div key={indicador.etiqueta} className="indicador-reporte">
                    <div className="indicador-reporte__cifra">{indicador.valor}</div>
                    <div className="indicador-reporte__etiqueta">
                        <ComponenteIconoSimbolo nombre={indicador.icono} tamano="chico" /> {indicador.etiqueta}
                    </div>
                </div>
            ))}
        </div>
    )
}

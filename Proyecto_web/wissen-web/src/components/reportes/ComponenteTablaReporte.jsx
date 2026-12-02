import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import { calcularPromedio } from '../../lib/reportes/calculosReporte'
import '../../styles/componentes/reportes/tabla-reporte.css'

// Tabla de resultados por publicación. filas son las de resumen_negocio o resumen_general.
// Con mostrarNegocio agrega la columna del negocio. Al pulsar una fila llama a alPulsarFila(fila).
export default function ComponenteTablaReporte({ filas = [], mostrarNegocio = false, alPulsarFila }) {
    return (
        <div className="tabla-reporte">
            <table className="tabla-reporte__tabla">
                <thead>
                    <tr>
                        <th className="tabla-reporte__izquierda">Publicación</th>
                        {mostrarNegocio && <th className="tabla-reporte__izquierda">Negocio</th>}
                        <th>Vistas</th>
                        <th>Clics WhatsApp</th>
                        <th>Calificación</th>
                        <th>Comentarios</th>
                    </tr>
                </thead>
                <tbody>
                    {filas.map((fila) => {
                        const promedio = calcularPromedio(fila.suma_estrellas, fila.num_calificaciones)
                        return (
                            <tr
                                key={fila.id_publicacion}
                                className="tabla-reporte__fila"
                                tabIndex={0}
                                onClick={() => alPulsarFila?.(fila)}
                                onKeyDown={(evento) => {
                                    if (evento.key === 'Enter') alPulsarFila?.(fila)
                                }}
                            >
                                <td className="tabla-reporte__izquierda">
                                    <div className="tabla-reporte__publicacion">
                                        <span className="tabla-reporte__miniatura">
                                            {fila.imagen_principal ? (
                                                <img src={fila.imagen_principal} alt="" loading="lazy" />
                                            ) : (
                                                <ComponenteIconoSimbolo nombre="imagen" />
                                            )}
                                        </span>
                                        <span>
                                            <b>{fila.nombre}</b>
                                            <span className="tabla-reporte__tipo">{fila.tipo || 'Producto'}</span>
                                        </span>
                                    </div>
                                </td>
                                {mostrarNegocio && <td className="tabla-reporte__izquierda">{fila.nombre_negocio}</td>}
                                <td>{fila.vistas}</td>
                                <td>{fila.clics_whatsapp}</td>
                                <td>{promedio === null ? '—' : `${promedio.toFixed(1)} ★`}</td>
                                <td>{fila.comentarios_nuevos}</td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}

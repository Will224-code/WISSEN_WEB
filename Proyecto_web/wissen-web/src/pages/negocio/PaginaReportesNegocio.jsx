import { useNavigate, useSearchParams } from 'react-router-dom'
import ComponenteMensajeVacio from '../../components/comunes/ComponenteMensajeVacio'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEncabezadoSeccion from '../../components/estructura/ComponenteEncabezadoSeccion'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteGraficaBarras from '../../components/reportes/ComponenteGraficaBarras'
import ComponenteIndicadoresReporte from '../../components/reportes/ComponenteIndicadoresReporte'
import ComponenteSelectorMes from '../../components/reportes/ComponenteSelectorMes'
import ComponenteTablaReporte from '../../components/reportes/ComponenteTablaReporte'
import ComponenteZonaEstadoCarga from '../../components/admin/ComponenteZonaEstadoCarga'
import { useNegocioAbierto } from '../../hooks/useNegocioAbierto'
import { useReporte } from '../../hooks/useReporte'
import { obtenerMasClics, sumarTotales } from '../../lib/reportes/calculosReporte'
import { obtenerEtiquetaMes } from '../../lib/reportes/meses'
import { obtenerResumenNegocio } from '../../services/reportes'
import '../../styles/paginas/administrador/panel-administrador.css'
import '../../styles/paginas/negocio/reportes-negocio.css'

const vistaGeneral = 'general'
const vistaPublicaciones = 'publicaciones'

// /mi-negocio/:id/reportes · vendedor con el negocio abierto
// Dos vistas del mismo resumen: General (cifras y publicaciones con más clics) y Por publicación (tabla).
// La vista se guarda en la dirección (?vista=publicaciones) para que sobreviva a recargar.
export default function PaginaReportesNegocio() {
    const navegar = useNavigate()
    const [parametros, setParametros] = useSearchParams()
    const { id, negocio } = useNegocioAbierto()

    const { filas, cargando, error, recargar, mes, cambiarMes } = useReporte(obtenerResumenNegocio, {
        idNegocio: id,
    })

    if (!negocio) return null

    const vista = parametros.get('vista') === vistaPublicaciones ? vistaPublicaciones : vistaGeneral
    const elegirVista = (nueva) => setParametros(nueva === vistaGeneral ? {} : { vista: nueva }, { replace: true })

    const sinPublicaciones = !cargando && !error && filas.length === 0

    return (
        <>
            <ComponenteBarraSuperior variante="negocio" negocio={negocio} activa="reportes" />
            <ComponenteEstructuraPagina>
                <ComponenteEncabezadoSeccion
                    titulo="Reportes"
                    apoyo={
                        vista === vistaGeneral
                            ? 'Cómo les fue a las publicaciones de tu negocio en el mes elegido.'
                            : 'Resultados de cada publicación en el mes elegido. Pulsa una para ver su detalle.'
                    }
                    accion={<ComponenteSelectorMes mes={mes} alCambiar={cambiarMes} />}
                />

                <div className="reportes-negocio__vistas" role="tablist" aria-label="Vista del reporte">
                    <ComponenteBotonGeneral
                        variante={vista === vistaGeneral ? 'primario' : 'contorno'}
                        chico
                        role="tab"
                        aria-selected={vista === vistaGeneral}
                        onClick={() => elegirVista(vistaGeneral)}
                    >
                        General
                    </ComponenteBotonGeneral>
                    <ComponenteBotonGeneral
                        variante={vista === vistaPublicaciones ? 'primario' : 'contorno'}
                        chico
                        role="tab"
                        aria-selected={vista === vistaPublicaciones}
                        onClick={() => elegirVista(vistaPublicaciones)}
                    >
                        Por publicación
                    </ComponenteBotonGeneral>
                </div>

                <ComponenteZonaEstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                    {sinPublicaciones && <ComponenteMensajeVacio mensaje="VAC-08" />}

                    {!sinPublicaciones && vista === vistaGeneral && (
                        <>
                            <ComponenteIndicadoresReporte totales={sumarTotales(filas)} />
                            <ComponenteTarjetaBase>
                                <h3 className="reportes-negocio__subtitulo">Publicaciones con más clics en WhatsApp</h3>
                                <p className="reportes-negocio__nota">
                                    Las 5 con más contactos en {obtenerEtiquetaMes(mes).toLowerCase()}.
                                </p>
                                {obtenerMasClics(filas).length === 0 ? (
                                    <p className="reportes-negocio__nota">Todavía no hay clics en este mes.</p>
                                ) : (
                                    <ComponenteGraficaBarras
                                        filas={obtenerMasClics(filas).map((fila) => ({
                                            id: fila.id_publicacion,
                                            nombre: fila.nombre,
                                            valor: Number(fila.clics_whatsapp),
                                        }))}
                                    />
                                )}
                            </ComponenteTarjetaBase>
                        </>
                    )}

                    {!sinPublicaciones && vista === vistaPublicaciones && (
                        <ComponenteTarjetaBase>
                            <ComponenteTablaReporte
                                filas={filas}
                                alPulsarFila={(fila) => navegar(`/mi-negocio/${id}/reportes/${fila.id_publicacion}`)}
                            />
                        </ComponenteTarjetaBase>
                    )}
                </ComponenteZonaEstadoCarga>
            </ComponenteEstructuraPagina>
        </>
    )
}

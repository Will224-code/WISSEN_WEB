import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeVacio from '../comunes/ComponenteMensajeVacio'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import ComponenteEncabezadoSeccion from '../estructura/ComponenteEncabezadoSeccion'
import ComponenteSelectorMes from '../reportes/ComponenteSelectorMes'
import ComponenteTablaReporte from '../reportes/ComponenteTablaReporte'
import ComponenteMensajeSugerencia from './ComponenteMensajeSugerencia'
import ComponenteZonaEstadoCarga from './ComponenteZonaEstadoCarga'
import { useCarga } from '../../hooks/useCarga'
import { useReporte } from '../../hooks/useReporte'
import { listarNegocios } from '../../services/negocios'
import { obtenerResumenGeneral } from '../../services/reportes'
import '../../styles/paginas/negocio/reportes-negocio.css'

// /admin/reportes · resultados de todo el sistema en un mes. El filtro por negocio se aplica en el navegador.
export default function ComponenteSeccionReportes() {
    const navegar = useNavigate()
    const [idNegocioFiltro, setIdNegocioFiltro] = useState('')

    const negocios = useCarga(listarNegocios)
    const { filas, cargando, error, recargar, mes, cambiarMes } = useReporte(obtenerResumenGeneral)

    const filasVisibles = idNegocioFiltro
        ? filas.filter((fila) => String(fila.id_negocio) === idNegocioFiltro)
        : filas

    return (
        <>
            <ComponenteEncabezadoSeccion
                titulo="Reportes"
                apoyo="Resultados de las publicaciones de todo el sistema en el mes elegido."
                accion={
                    <div className="reportes-negocio__filtros">
                        <label className="selector-mes">
                            Negocio
                            <select
                                className="selector-mes__lista"
                                value={idNegocioFiltro}
                                onChange={(evento) => setIdNegocioFiltro(evento.target.value)}
                            >
                                <option value="">Todos los negocios</option>
                                {(negocios.datos ?? []).map((negocio) => (
                                    <option key={negocio.id_negocio} value={negocio.id_negocio}>
                                        {negocio.nombre}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <ComponenteSelectorMes mes={mes} alCambiar={cambiarMes} />
                    </div>
                }
            />
            <ComponenteMensajeSugerencia mensaje="SUG-06" />

            <ComponenteZonaEstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                {filasVisibles.length === 0 ? (
                    <ComponenteMensajeVacio mensaje="VAC-11" />
                ) : (
                    <ComponenteTarjetaBase>
                        <ComponenteTablaReporte
                            filas={filasVisibles}
                            mostrarNegocio
                            alPulsarFila={(fila) => navegar(`/admin/reportes/${fila.id_publicacion}`)}
                        />
                    </ComponenteTarjetaBase>
                )}
            </ComponenteZonaEstadoCarga>
        </>
    )
}

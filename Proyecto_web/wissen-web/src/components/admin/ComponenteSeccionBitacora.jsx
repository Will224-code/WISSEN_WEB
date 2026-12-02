import { useEffect, useState } from 'react'
import ComponenteCampoBuscador from '../formularios/ComponenteCampoBuscador'
import ComponenteEncabezadoSeccion from '../estructura/ComponenteEncabezadoSeccion'
import ComponenteMensajeVacio from '../comunes/ComponenteMensajeVacio'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import { useCarga } from '../../hooks/useCarga'
import { listarBitacora } from '../../services/administracion'
import ComponenteZonaEstadoCarga from './ComponenteZonaEstadoCarga'
import { unirTextos } from '../../lib/formato/nombres'

function formatearFechaHora(fecha) {
    const fechaComoDato = new Date(fecha)
    return Number.isNaN(fechaComoDato.getTime())
        ? fecha
        : fechaComoDato.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
}

// Qué se eliminó: el tipo de baja y el dato que la identifica
function queSeElimino(baja) {
    let datoEntreComillas = ''
    if (baja.dato_identificador) {
        datoEntreComillas = `«${baja.dato_identificador}»`
    }

    return unirTextos([baja.tipo_baja, datoEntreComillas])
}

// /admin/bitacora · solo lectura, con buscador
export default function ComponenteSeccionBitacora({ alContar }) {
    const [texto, setTexto] = useState('')
    const { datos: bajas, error, cargando, recargar } = useCarga(listarBitacora)

    useEffect(() => {
        if (bajas) alContar(bajas.length)
    }, [bajas, alContar])

    const consulta = texto.trim().toLowerCase()
    const visibles = (bajas ?? []).filter((baja) =>
        `${queSeElimino(baja)} ${baja.administrador ?? ''} ${formatearFechaHora(baja.fecha)}`
            .toLowerCase()
            .includes(consulta),
    )

    return (
        <>
            <ComponenteEncabezadoSeccion
                titulo="Bitácora de bajas"
                apoyo="Registro de todo lo que se ha eliminado. No se puede editar ni borrar."
                accion={<ComponenteCampoBuscador valor={texto} alBuscar={setTexto} marcador="Buscar en la bitácora" />}
            />

            <ComponenteZonaEstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                {visibles.length === 0 ? (
                    <ComponenteMensajeVacio mensaje={bajas && bajas.length > 0 ? 'VAC-02' : 'VAC-14'} />
                ) : (
                    <ComponenteTarjetaBase className="panel-admin__tarjeta">
                        <ul className="panel-admin__lista">
                            <li
                                className="panel-admin__fila-bitacora panel-admin__fila-bitacora--titulos"
                                aria-hidden="true"
                            >
                                <span className="panel-admin__bitacora-grande">Qué se eliminó</span>
                                <span>Administrador</span>
                                <span>Fecha</span>
                            </li>
                            {visibles.map((baja, posicion) => (
                                <li
                                    key={baja.id_bitacora ?? `${baja.fecha}-${posicion}`}
                                    className="panel-admin__fila-bitacora"
                                >
                                    <span className="panel-admin__bitacora-grande">{queSeElimino(baja)}</span>
                                    <span>{baja.administrador}</span>
                                    <span className="panel-admin__bitacora-fecha">
                                        {formatearFechaHora(baja.fecha)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </ComponenteTarjetaBase>
                )}
            </ComponenteZonaEstadoCarga>
        </>
    )
}

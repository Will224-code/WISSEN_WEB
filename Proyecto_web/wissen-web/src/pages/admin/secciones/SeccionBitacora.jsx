import { useEffect } from 'react'
import EstadoVacio from '../../../components/EstadoVacio'
import { listarBitacora } from '../../../services/administracion'
import EstadoCarga from '../apoyo/EstadoCarga'
import { useCarga } from '../apoyo/useCarga'

function formatearFecha(fecha) {
  const date = new Date(fecha)
  return Number.isNaN(date.getTime()) ? fecha : date.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
}

// Sección «Bitácora» · solo lectura, sin buscador
export default function SeccionBitacora({ alContar }) {
  const { datos: bajas, error, cargando, recargar } = useCarga(listarBitacora)

  useEffect(() => {
    if (bajas) alContar(bajas.length)
  }, [bajas, alContar])

  return (
    <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
      {bajas && bajas.length === 0 ? (
        <EstadoVacio mensaje="VAC-14" />
      ) : (
        <div className="panel-admin__tabla-caja">
          <table className="panel-admin__tabla">
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Tipo de baja</th>
                <th scope="col">Dato</th>
                <th scope="col">Administrador</th>
              </tr>
            </thead>
            <tbody>
              {(bajas ?? []).map((baja, posicion) => (
                <tr key={baja.id_bitacora ?? `${baja.fecha}-${posicion}`}>
                  <td>{formatearFecha(baja.fecha)}</td>
                  <td>{baja.tipo_baja}</td>
                  <td>{baja.dato_identificador}</td>
                  <td>{baja.administrador}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </EstadoCarga>
  )
}

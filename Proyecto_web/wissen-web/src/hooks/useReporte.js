import { useCallback, useState } from 'react'
import { obtenerMesActual } from '../lib/reportes/meses'
import { useCarga } from './useCarga'

// Reporte de un mes. pedirResumen es una función de services/reportes.js (por ejemplo obtenerResumenNegocio)
// y parametros lo que necesita además del mes (por ejemplo { idNegocio }). Al cambiar de mes se vuelve a pedir.
// parametros debe tener valores simples (texto o número) para no pedir de más.
export function useReporte(pedirResumen, parametros = {}) {
    const [mes, setMes] = useState(obtenerMesActual)

    const clave = JSON.stringify(parametros)
    const pedir = useCallback(
        () => pedirResumen({ ...JSON.parse(clave), mes }),
        [pedirResumen, clave, mes],
    )
    const { datos, cargando, error, recargar } = useCarga(pedir)

    return { filas: datos ?? [], cargando, error, recargar, mes, cambiarMes: setMes }
}

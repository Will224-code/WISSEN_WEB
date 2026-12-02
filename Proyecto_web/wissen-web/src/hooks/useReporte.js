import { useCallback, useState } from 'react'
import { obtenerMesActual } from '../lib/reportes/meses'
import { useCarga } from './useCarga'

// Reporte de un mes. pedirResumen es una función de services/reportes.js (por ejemplo obtenerResumenNegocio)
// y parametros lo que necesita además del mes (por ejemplo { idNegocio }). Al cambiar de mes se vuelve a pedir.
// parametros debe tener valores simples (texto o número) para no pedir de más.
export function useReporte(pedirResumen, parametros = {}) {
    const [mes, setMes] = useState(obtenerMesActual)

    // parametros es un objeto nuevo en cada render, así que se compara como texto
    // para volver a pedir el reporte solo cuando sus valores cambian de verdad
    const parametrosComoTexto = JSON.stringify(parametros)

    const pedir = useCallback(() => {
        const parametrosDelReporte = JSON.parse(parametrosComoTexto)
        return pedirResumen({ ...parametrosDelReporte, mes })
    }, [pedirResumen, parametrosComoTexto, mes])

    const { datos, cargando, error, recargar } = useCarga(pedir)

    // Sin datos todavía, las filas son una lista vacía
    let filas = []
    if (datos) {
        filas = datos
    }

    return { filas, cargando, error, recargar, mes, cambiarMes: setMes }
}

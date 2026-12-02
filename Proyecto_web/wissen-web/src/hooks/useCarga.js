import { useCallback, useEffect, useMemo, useState } from 'react'

// Carga datos al abrir la página y cada vez que cambia `cargar` o se llama `recargar`.
// cargar: función async que devuelve { datos, error } (como los servicios).
// IMPORTANTE: `cargar` debe ser estable (función de módulo o useCallback).
// Devuelve { datos, error, cargando, recargar }.
export function useCarga(cargar) {
    const [version, setVersion] = useState(0)
    const [resultado, setResultado] = useState({ solicitud: null, datos: null, error: '' })

    const solicitud = useMemo(() => ({ cargar, version }), [cargar, version])

    useEffect(() => {
        let activo = true
        solicitud.cargar().then(({ datos, error }) => {
            if (activo) setResultado({ solicitud, datos: error ? null : datos, error: error ?? '' })
        })
        return () => {
            activo = false
        }
    }, [solicitud])

    const recargar = useCallback(() => setVersion((versionAnterior) => versionAnterior + 1), [])
    const cargando = resultado.solicitud !== solicitud

    return {
        datos: cargando ? null : resultado.datos,
        error: cargando ? '' : resultado.error,
        cargando,
        recargar,
    }
}

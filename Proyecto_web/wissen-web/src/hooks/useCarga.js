import { useCallback, useEffect, useMemo, useState } from 'react'

// Pide datos al abrir la página y cada vez que cambia cargar o se llama recargar.
// cargar debe ser estable (una función fuera del componente o con useCallback).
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

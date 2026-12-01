import { useCallback, useEffect, useMemo, useState } from 'react'

// Carga una lista al abrir la sección y cada vez que cambia `cargar` o se llama `recargar`.
// cargar: función async que devuelve { datos, error } (como los servicios).
// Devuelve { datos, error, cargando, recargar }.
export function useCarga(cargar) {
  const [version, setVersion] = useState(0)
  const [resultado, setResultado] = useState({ solicitud: null, datos: null, error: '' })

  // Cada cambio de `cargar` o de versión es una solicitud nueva; mientras su respuesta
  // no llega, `cargando` es verdadero (se deriva, sin cambiar estado dentro del efecto).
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

  const recargar = useCallback(() => setVersion((v) => v + 1), [])
  const cargando = resultado.solicitud !== solicitud

  return {
    datos: cargando ? null : resultado.datos,
    error: cargando ? '' : resultado.error,
    cargando,
    recargar,
  }
}

// Devuelve `valor` pero solo después de que deja de cambiar `espera` milisegundos
// (para no llamar a Supabase por cada tecla).
export function useRetardo(valor, espera = 300) {
  const [retardado, setRetardado] = useState(valor)

  useEffect(() => {
    const temporizador = setTimeout(() => setRetardado(valor), espera)
    return () => clearTimeout(temporizador)
  }, [valor, espera])

  return retardado
}

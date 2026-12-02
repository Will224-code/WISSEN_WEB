import { useCallback, useEffect, useRef, useState } from 'react'
import { eliminarImagen, subirImagen } from '../services/imagenes'
import { obtenerMensaje } from '../lib/mensajes'
import { esImagenPermitida } from '../lib/imagenes/validarImagen'

// Maneja la foto de un formulario de edición sin tocar Storage hasta guardar.
// guardar devuelve la url nueva, null si se quitó o undefined si no hubo cambios.
// limpiarAnterior borra la foto vieja, se llama después de guardar bien.
export function useFoto(urlActual) {
    const [estado, setEstado] = useState({ archivo: null, vista: null, quitada: false })
    const vistaActual = useRef(null)

    // Libera la vista previa al salir de la página
    useEffect(() => {
        return () => {
            if (vistaActual.current) URL.revokeObjectURL(vistaActual.current)
        }
    }, [])

    function cambiarVista(nueva) {
        if (vistaActual.current) URL.revokeObjectURL(vistaActual.current)
        vistaActual.current = nueva
    }

    const elegir = useCallback((archivo) => {
        if (!esImagenPermitida(archivo)) return obtenerMensaje('PUB-03')
        const vista = URL.createObjectURL(archivo)
        cambiarVista(vista)
        setEstado({ archivo, vista, quitada: false })
        return ''
    }, [])

    const quitar = useCallback(() => {
        cambiarVista(null)
        setEstado({ archivo: null, vista: null, quitada: true })
    }, [])

    const mostrada = estado.quitada ? null : (estado.vista ?? urlActual ?? null)

    async function guardar(destino) {
        if (estado.archivo) {
            const { datos: url, error } = await subirImagen({ archivo: estado.archivo, destino })
            return error ? { url: undefined, error } : { url, error: '' }
        }
        if (estado.quitada) return { url: null, error: '' }
        return { url: undefined, error: '' }
    }

    // Si no se puede borrar la foto vieja solo queda un archivo sin usar
    async function limpiarAnterior() {
        if (urlActual && (estado.archivo || estado.quitada)) await eliminarImagen({ urlImagen: urlActual })
    }

    return { mostrada, elegir, quitar, guardar, limpiarAnterior }
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { eliminarImagen, subirImagen } from '../services/imagenes'
import { obtenerMensaje } from '../lib/mensajes'
import { esImagenPermitida } from '../lib/imagenes/validarImagen'

// Maneja la foto de un formulario de edición (perfil o negocio) sin tocar Storage hasta guardar.
// urlActual: la foto que ya tiene guardada (o null)
// Devuelve:
//   mostrada  → lo que debe verse ahora (vista previa de la nueva, nada si se quitó, o la actual)
//   elegir(archivo) → prepara una foto nueva; devuelve el texto de error (PUB-03) o '' si sirve
//   quitar() → marca la foto para quitarla
//   guardar(destino) → sube lo pendiente. Devuelve { url, error }: url es el valor para guardar en la base
//        (undefined = sin cambios, null = quitar, texto = URL nueva)
//   limpiarAnterior() → borra de Storage la foto vieja si fue reemplazada o quitada (llamar después de guardar bien)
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

    // La foto vieja ya no sirve si se cambió o se quitó. Si no se puede borrar, solo queda un archivo sin usar.
    async function limpiarAnterior() {
        if (urlActual && (estado.archivo || estado.quitada)) await eliminarImagen({ urlImagen: urlActual })
    }

    return { mostrada, elegir, quitar, guardar, limpiarAnterior }
}

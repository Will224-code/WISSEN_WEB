import { useEffect, useRef, useState } from 'react'
import { eliminarImagen, subirImagen } from '../services/imagenes'
import { obtenerMensaje } from '../lib/mensajes'
import { esImagenPermitida } from '../lib/imagenes/validarImagen'

// Maneja la foto de un formulario de edición sin tocar Storage hasta guardar.
// guardar devuelve la url nueva, null si se quitó o undefined si no hubo cambios.
// limpiarAnterior borra la foto vieja, se llama después de guardar bien.
export function useFoto(urlActual) {
    // archivo: la foto nueva elegida, vista: su dirección temporal para mostrarla, quitada: si se quitó la foto
    const [estado, setEstado] = useState({ archivo: null, vista: null, quitada: false })

    // Guarda la vista previa actual para poder liberarla cuando ya no se use
    const vistaActual = useRef(null)

    // Libera la vista previa al salir de la página
    useEffect(() => {
        return () => {
            if (vistaActual.current) {
                URL.revokeObjectURL(vistaActual.current)
            }
        }
    }, [])

    // Cambia la vista previa y libera la anterior
    function cambiarVista(vistaNueva) {
        if (vistaActual.current) {
            URL.revokeObjectURL(vistaActual.current)
        }

        vistaActual.current = vistaNueva
    }

    // Devuelve un texto de error, o vacío si la foto se aceptó
    function elegir(archivo) {
        if (!esImagenPermitida(archivo)) {
            return obtenerMensaje('PUB-03')
        }

        const vista = URL.createObjectURL(archivo)
        cambiarVista(vista)
        setEstado({ archivo, vista, quitada: false })
        return ''
    }

    function quitar() {
        cambiarVista(null)
        setEstado({ archivo: null, vista: null, quitada: true })
    }

    // La foto que se muestra: ninguna si se quitó, la nueva si se eligió, o la que ya tenía
    let mostrada = null
    if (!estado.quitada) {
        mostrada = estado.vista || urlActual || null
    }

    async function guardar(destino) {
        // Si se eligió una foto nueva, se sube
        if (estado.archivo) {
            const { datos: urlNueva, error: errorSubir } = await subirImagen({ archivo: estado.archivo, destino })

            if (errorSubir) {
                return { url: undefined, error: errorSubir }
            }

            return { url: urlNueva, error: '' }
        }

        // Si se quitó la foto, la url queda en null
        if (estado.quitada) {
            return { url: null, error: '' }
        }

        // Si no hubo cambios, la url queda undefined
        return { url: undefined, error: '' }
    }

    // Si no se puede borrar la foto vieja solo queda un archivo sin usar
    async function limpiarAnterior() {
        const huboCambio = estado.archivo || estado.quitada

        if (urlActual && huboCambio) {
            await eliminarImagen({ urlImagen: urlActual })
        }
    }

    return { mostrada, elegir, quitar, guardar, limpiarAnterior }
}

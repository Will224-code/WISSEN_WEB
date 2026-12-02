import { useCallback, useState } from 'react'
import { listarComentarios } from '../services/comentarios'
import { ordenComentariosRecientes } from '../lib/constantes'
import { useCarga } from './useCarga'

// Comentarios de una publicacion con su orden elegido.
// Devuelve { comentarios, orden, cambiarOrden, recargar }:
//   comentarios  resultado de useCarga ({ datos, error, cargando })
//   recargar()   vuelve a pedirlos (despues de comentar o eliminar)
export function useComentarios(idPublicacion) {
    const [orden, setOrden] = useState(ordenComentariosRecientes)

    const pedirComentarios = useCallback(
        () => listarComentarios({ idPublicacion, orden }),
        [idPublicacion, orden],
    )
    const { recargar, ...comentarios } = useCarga(pedirComentarios)

    return { comentarios, orden, cambiarOrden: setOrden, recargar }
}

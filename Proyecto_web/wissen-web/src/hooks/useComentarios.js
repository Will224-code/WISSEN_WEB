import { useCallback, useState } from 'react'
import { listarComentarios } from '../services/comentarios'
import { ordenComentariosRecientes } from '../lib/constantes'
import { useCarga } from './useCarga'

// Comentarios de una publicación y su orden. Se llama recargar después de comentar o eliminar.
export function useComentarios(idPublicacion) {
    const [orden, setOrden] = useState(ordenComentariosRecientes)

    const pedirComentarios = useCallback(() => listarComentarios({ idPublicacion, orden }), [idPublicacion, orden])
    const { recargar, ...comentarios } = useCarga(pedirComentarios)

    return { comentarios, orden, cambiarOrden: setOrden, recargar }
}

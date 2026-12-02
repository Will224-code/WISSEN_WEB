import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

// Guardia de las páginas /mi-negocio/:id. Si el negocio abierto no coincide con la ruta
// (por ejemplo al recargar), manda a entrar de nuevo al negocio.
export function useNegocioAbierto() {
    const { id } = useParams()
    const { negocioAbierto } = useAuth()
    const navegar = useNavigate()

    // El negocio abierto coincide si existe y su id es el de la ruta (la ruta trae el id como texto)
    let coincide = false
    if (negocioAbierto && String(negocioAbierto.id_negocio) === String(id)) {
        coincide = true
    }

    useEffect(() => {
        if (!coincide) {
            navegar(`/mi-negocio/${id}/entrar`, { replace: true })
        }
    }, [coincide, id, navegar])

    let negocio = null
    if (coincide) {
        negocio = negocioAbierto
    }

    return { id, negocio }
}

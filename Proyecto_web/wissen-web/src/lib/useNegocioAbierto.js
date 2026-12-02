import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

// Guardia de las páginas /mi-negocio/:id/...
// Si el negocio abierto no es el de la ruta (por ejemplo, tras recargar la página),
// manda a /mi-negocio/:id/entrar. Devuelve { id, negocio } (negocio es null mientras no coincida).
export function useNegocioAbierto() {
    const { id } = useParams()
    const { negocioAbierto } = useAuth()
    const navegar = useNavigate()
    const coincide = Boolean(negocioAbierto) && String(negocioAbierto.id_negocio) === String(id)

    useEffect(() => {
        if (!coincide) navegar(`/mi-negocio/${id}/entrar`, { replace: true })
    }, [coincide, id, navegar])

    return { id, negocio: coincide ? negocioAbierto : null }
}

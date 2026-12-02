import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './contexto.js'
import { entrarUsuario, registrarUsuario, salirUsuario, usuarioActual } from '../services/auth'
import { rolVisitante } from '../lib/constantes'

// Guarda quién tiene la sesión, su rol y el [negocio abierto] del vendedor.
// El negocio abierto solo vive en memoria, al recargar la página se pierde a propósito.
export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [negocioAbierto, setNegocioAbierto] = useState(null)

    // Recupera la sesión al abrir la app, si hay una
    useEffect(() => {
        let activo = true
        usuarioActual().then(({ datos }) => {
            if (!activo) return
            setUsuario(datos)
            setCargando(false)
        })
        return () => {
            activo = false
        }
    }, [])

    // Vuelve a leer al usuario después de entrar o registrarse
    const refrescar = useCallback(async () => {
        const { datos, error } = await usuarioActual()
        setUsuario(datos)
        return { datos, error }
    }, [])

    const entrar = useCallback(
        async (credenciales) => {
            const { error } = await entrarUsuario(credenciales)
            if (error) return { datos: null, error }

            // Si no se puede leer al usuario se cierra la sesión, para no dejarla abierta a medias
            const respuestaUsuario = await refrescar()
            if (respuestaUsuario.error) {
                await salirUsuario()
                return { datos: null, error: respuestaUsuario.error }
            }
            return respuestaUsuario
        },
        [refrescar],
    )

    const registrar = useCallback(
        async (formulario) => {
            const { error } = await registrarUsuario(formulario)
            if (error) return { datos: null, error }
            // Después de registrarse entra solo
            return entrar({ matricula: formulario.matricula, contrasena: formulario.contrasena })
        },
        [entrar],
    )

    const salir = useCallback(async () => {
        const { error } = await salirUsuario()
        if (error) return { datos: null, error }
        setUsuario(null)
        setNegocioAbierto(null)
        return { datos: null, error: null }
    }, [])

    const abrirNegocio = useCallback((negocio) => setNegocioAbierto(negocio), [])
    const cerrarNegocio = useCallback(() => setNegocioAbierto(null), [])

    const valor = useMemo(
        () => ({
            usuario,
            rol: usuario?.rol ?? rolVisitante,
            cargando,
            entrar,
            registrar,
            salir,
            refrescar,
            negocioAbierto,
            abrirNegocio,
            cerrarNegocio,
        }),
        [usuario, cargando, entrar, registrar, salir, refrescar, negocioAbierto, abrirNegocio, cerrarNegocio],
    )

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

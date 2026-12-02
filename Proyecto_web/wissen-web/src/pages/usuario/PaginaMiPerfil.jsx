import { useEffect } from 'react'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteSeccionDatosPerfil from '../../components/perfil/ComponenteSeccionDatosPerfil'
import ComponenteSeccionMisNegocios from '../../components/perfil/ComponenteSeccionMisNegocios'
import { useAuth } from '../../context/useAuth'
import '../../styles/paginas/usuario/mi-perfil.css'

// Pantalla 5 · /perfil · usuario con sesión
export default function PaginaMiPerfil() {
    const { usuario, cerrarNegocio } = useAuth()

    // Estar en «Mi perfil» significa estar fuera de cualquier negocio
    useEffect(() => {
        cerrarNegocio()
    }, [cerrarNegocio])

    return (
        <>
            <ComponenteBarraSuperior variante="perfil" />
            <ComponenteEstructuraPagina>
                <div className="mi-perfil">
                    <ComponenteSeccionDatosPerfil usuario={usuario} />
                    <ComponenteSeccionMisNegocios />
                </div>
            </ComponenteEstructuraPagina>
        </>
    )
}

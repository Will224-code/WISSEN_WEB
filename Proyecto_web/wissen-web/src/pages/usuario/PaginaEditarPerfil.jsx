import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteFormularioEdicionPerfil from '../../components/perfil/ComponenteFormularioEdicionPerfil'
import '../../styles/paginas/usuario/editar-perfil.css'

// /perfil/editar · usuario con sesión
export default function PaginaEditarPerfil() {
    return (
        <ComponenteEstructuraPagina>
            <ComponenteFormularioEdicionPerfil />
        </ComponenteEstructuraPagina>
    )
}

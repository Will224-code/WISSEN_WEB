// Filtros sin nada elegido, los usan el catálogo, el listado de negocios y el panel del administrador.
export const FILTROS_VACIOS = { texto: '', idCategoria: '', tipo: '' }

// ¿Hay algún filtro elegido?
export function hayFiltrosActivos(filtros) {
    if (filtros.texto.trim() !== '') {
        return true
    }

    if (filtros.idCategoria) {
        return true
    }

    if (filtros.tipo) {
        return true
    }

    return false
}

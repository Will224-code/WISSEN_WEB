// Filtros sin nada elegido: los usan BarraFiltros y las páginas con filtros
// (Catalogo, ListadoNegocios y el panel del administrador).
export const FILTROS_VACIOS = { texto: '', idCategoria: '', tipo: '' }

// ¿Hay algún filtro elegido?
export function hayFiltrosActivos(filtros) {
    return Boolean(filtros.texto.trim() || filtros.idCategoria || filtros.tipo)
}

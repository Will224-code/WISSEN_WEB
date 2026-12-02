import { FILTROS_VACIOS, hayFiltrosActivos } from '../../lib/filtros'
import ComponenteCampoBuscador from './ComponenteCampoBuscador'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/formularios/barra-filtros.css'

const TIPOS = [
    { valor: '', etiqueta: 'Todos' },
    { valor: 'Producto', etiqueta: 'Productos' },
    { valor: 'Servicio', etiqueta: 'Servicios' },
]

// Buscador + categoría + tipo + contador + «Limpiar filtros» (.bfbar del boceto).
// filtros: { texto, idCategoria, tipo } · alCambiar(filtrosNuevos)
// categorias: lista de listarCategorias ({ id_categoria, nombre })
// conTipo: muestra Todos / Productos / Servicios (en ListadoNegocios va en false)
// total: cuántos resultados hay cargados (si no llega, no se muestra el contador)
export default function ComponenteBarraFiltros({
    filtros = FILTROS_VACIOS,
    alCambiar,
    categorias = [],
    conTipo = true,
    total,
    marcador = 'Buscar publicación',
    className = '',
}) {
    const hayFiltros = hayFiltrosActivos(filtros)

    function cambiar(campo, valor) {
        alCambiar?.({ ...filtros, [campo]: valor })
    }

    return (
        <div className={['barra-filtros', className].filter(Boolean).join(' ')}>
            <ComponenteCampoBuscador
                className="barra-filtros__buscador"
                valor={filtros.texto}
                alBuscar={(texto) => cambiar('texto', texto)}
                marcador={marcador}
            />

            <select
                className="barra-filtros__lista"
                aria-label="Categoría"
                value={filtros.idCategoria}
                onChange={(evento) => cambiar('idCategoria', evento.target.value)}
            >
                <option value="">Todas las categorías</option>
                {categorias.map((categoria) => (
                    <option key={categoria.id_categoria} value={categoria.id_categoria}>
                        {categoria.nombre}
                    </option>
                ))}
            </select>

            {conTipo && (
                <div className="barra-filtros__tipos" role="group" aria-label="Tipo">
                    {TIPOS.map((tipo) => (
                        <button
                            key={tipo.etiqueta}
                            type="button"
                            className={['barra-filtros__tipo', filtros.tipo === tipo.valor && 'es-activa']
                                .filter(Boolean)
                                .join(' ')}
                            aria-pressed={filtros.tipo === tipo.valor}
                            onClick={() => cambiar('tipo', tipo.valor)}
                        >
                            {tipo.etiqueta}
                        </button>
                    ))}
                </div>
            )}

            {total !== undefined && (
                <span className="barra-filtros__contador">
                    {total} {total === 1 ? 'resultado' : 'resultados'}
                </span>
            )}

            {hayFiltros && (
                <button type="button" className="barra-filtros__limpiar" onClick={() => alCambiar?.(FILTROS_VACIOS)}>
                    <ComponenteIconoSimbolo nombre="cerrar" tamano="chico" />
                    Limpiar filtros
                </button>
            )}
        </div>
    )
}

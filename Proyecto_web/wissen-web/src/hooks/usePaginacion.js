import { useCallback, useState } from 'react'
import { publicacionesPorPagina } from '../services/publicaciones'
import { useCarga } from './useCarga'

// Lista con botón [Ver más]: pide la página 1 y va sumando las siguientes.
// Si cambia pedirPagina (otros filtros) vuelve a la página 1, por eso debe ser estable.
export function usePaginacion(pedirPagina, { campoId = 'id_publicacion', tamanoPagina = publicacionesPorPagina } = {}) {
    const cargarPrimeraPagina = useCallback(() => pedirPagina(1), [pedirPagina])
    const { datos: primeraPagina, error, cargando, recargar } = useCarga(cargarPrimeraPagina)

    // Las páginas siguientes se guardan junto con la primera página a la que pertenecen
    const [paginasSiguientes, setPaginasSiguientes] = useState({ base: null, lista: [], pagina: 1, hayMas: false })
    const [cargandoMas, setCargandoMas] = useState(false)
    const [errorMas, setErrorMas] = useState('')

    // Si cambia la primera página (otros filtros o recarga), las siguientes ya no sirven y se descartan
    const siguientesVigentes = primeraPagina !== null && paginasSiguientes.base === primeraPagina

    // Se arma la lista que se muestra: la primera página y, si las hay, las siguientes
    let lista = []
    let paginaActual = 1
    let hayMas = false

    if (primeraPagina && siguientesVigentes) {
        lista = primeraPagina.concat(paginasSiguientes.lista)
        paginaActual = paginasSiguientes.pagina
        hayMas = paginasSiguientes.hayMas
    } else if (primeraPagina) {
        lista = primeraPagina
        // Si la página llegó completa, puede haber más
        hayMas = primeraPagina.length === tamanoPagina
    }

    // Revisa si una fila ya está en la lista, para no mostrarla dos veces
    function yaEstaEnLaLista(filaNueva) {
        for (const fila of lista) {
            if (fila[campoId] === filaNueva[campoId]) {
                return true
            }
        }

        return false
    }

    async function verMas() {
        setCargandoMas(true)
        setErrorMas('')
        const { datos: listaNueva, error: errorVerMas } = await pedirPagina(paginaActual + 1)
        setCargandoMas(false)

        if (errorVerMas) {
            setErrorMas(errorVerMas)
            return
        }

        // Solo las filas nuevas, por si algo cambió entre una página y otra
        const filasNuevas = []
        for (const fila of listaNueva) {
            if (!yaEstaEnLaLista(fila)) {
                filasNuevas.push(fila)
            }
        }

        // Se suman a las que ya se habían pedido antes
        let siguientesAnteriores = []
        if (siguientesVigentes) {
            siguientesAnteriores = paginasSiguientes.lista
        }

        setPaginasSiguientes({
            base: primeraPagina,
            lista: siguientesAnteriores.concat(filasNuevas),
            pagina: paginaActual + 1,
            hayMas: listaNueva.length === tamanoPagina,
        })
    }

    return { lista, cargando, error, hayMas, cargandoMas, errorMas, verMas, recargar }
}

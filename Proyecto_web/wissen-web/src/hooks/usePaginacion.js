import { useCallback, useState } from 'react'
import { publicacionesPorPagina } from '../services/publicaciones'
import { useCarga } from './useCarga'

// Lista con botón [Ver más]: pide la página 1 y va sumando las siguientes.
// Si cambia pedirPagina (otros filtros) vuelve a la página 1, por eso debe ser estable.
export function usePaginacion(pedirPagina, { campoId = 'id_publicacion', tamanoPagina = publicacionesPorPagina } = {}) {
    const cargarPrimeraPagina = useCallback(() => pedirPagina(1), [pedirPagina])
    const { datos: primeraPagina, error, cargando, recargar } = useCarga(cargarPrimeraPagina)

    // Las páginas siguientes se descartan si cambia la primera (otros filtros o recarga)
    const [paginasSiguientes, setPaginasSiguientes] = useState({ base: null, lista: [], pagina: 1, hayMas: false })
    const [cargandoMas, setCargandoMas] = useState(false)
    const [errorMas, setErrorMas] = useState('')

    const siguientesVigentes = primeraPagina !== null && paginasSiguientes.base === primeraPagina
    const lista = primeraPagina ? [...primeraPagina, ...(siguientesVigentes ? paginasSiguientes.lista : [])] : []
    const paginaActual = siguientesVigentes ? paginasSiguientes.pagina : 1
    const hayMas = primeraPagina
        ? siguientesVigentes
            ? paginasSiguientes.hayMas
            : primeraPagina.length === tamanoPagina
        : false

    async function verMas() {
        setCargandoMas(true)
        setErrorMas('')
        const { datos: listaNueva, error: errorVerMas } = await pedirPagina(paginaActual + 1)
        setCargandoMas(false)

        if (errorVerMas) {
            setErrorMas(errorVerMas)
            return
        }

        // Sin repetir filas, por si algo cambió entre una página y otra
        const idsCargados = new Set(lista.map((fila) => fila[campoId]))
        setPaginasSiguientes({
            base: primeraPagina,
            lista: [
                ...(siguientesVigentes ? paginasSiguientes.lista : []),
                ...listaNueva.filter((fila) => !idsCargados.has(fila[campoId])),
            ],
            pagina: paginaActual + 1,
            hayMas: listaNueva.length === tamanoPagina,
        })
    }

    return { lista, cargando, error, hayMas, cargandoMas, errorMas, verMas, recargar }
}

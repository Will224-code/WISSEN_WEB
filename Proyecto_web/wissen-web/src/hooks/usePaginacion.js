import { useCallback, useState } from 'react'
import { publicacionesPorPagina } from '../services/publicaciones'
import { useCarga } from './useCarga'

// Lista paginada con boton "Ver mas".
// pedirPagina(numeroPagina): funcion async que devuelve { datos, error } (como los servicios).
// IMPORTANTE: pedirPagina debe ser estable (useCallback); cuando cambia (otros filtros) se vuelve a la pagina 1.
// campoId: campo que identifica cada fila, para no repetir filas entre paginas.
// Devuelve { lista, cargando, error, hayMas, cargandoMas, errorMas, verMas, recargar }.
export function usePaginacion(pedirPagina, { campoId = 'id_publicacion', tamanoPagina = publicacionesPorPagina } = {}) {
    const cargarPrimeraPagina = useCallback(() => pedirPagina(1), [pedirPagina])
    const { datos: primeraPagina, error, cargando, recargar } = useCarga(cargarPrimeraPagina)

    // Paginas siguientes, ligadas a la primera con la que se pidieron:
    // si la primera cambia (otros filtros o recarga), lo acumulado se descarta solo.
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

        // Sin duplicados, por si algo cambio entre una pagina y otra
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

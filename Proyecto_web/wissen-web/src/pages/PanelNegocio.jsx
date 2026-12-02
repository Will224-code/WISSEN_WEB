import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import EstadoVacio from '../components/EstadoVacio'
import Icono from '../components/Icono'
import TarjetaPublicacion from '../components/TarjetaPublicacion'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useNegocioAbierto } from '../lib/useNegocioAbierto'
import { listarPublicaciones } from '../services/publicaciones'
import '../styles/paginas/panel-negocio.css'

const POR_PAGINA = 10

// Pantalla 9 · /mi-negocio/:id · vendedor con el negocio abierto
export default function PanelNegocio() {
    const navegar = useNavigate()
    const { id, negocio } = useNegocioAbierto()

    const [publicaciones, setPublicaciones] = useState([])
    const [pagina, setPagina] = useState(1)
    const [hayMas, setHayMas] = useState(false)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    // Guarda el resultado de pedir una página
    const aplicar = useCallback((numero, { datos, error: errorCarga }) => {
        setCargando(false)
        if (errorCarga) return setError(errorCarga)
        setPublicaciones((previas) => (numero === 1 ? datos : [...previas, ...datos]))
        setHayMas(datos.length === POR_PAGINA)
        setPagina(numero)
    }, [])

    // Para los botones «Ver más» y «Reintentar»
    function cargarPagina(numero) {
        setCargando(true)
        setError('')
        listarPublicaciones({ idNegocio: id, pagina: numero }).then((resultado) => aplicar(numero, resultado))
    }

    // Primera página al abrir el panel
    useEffect(() => {
        if (!negocio) return undefined
        let activo = true
        listarPublicaciones({ idNegocio: id, pagina: 1 }).then((resultado) => {
            if (activo) aplicar(1, resultado)
        })
        return () => {
            activo = false
        }
    }, [negocio, id, aplicar])

    if (!negocio) return null

    const irAPublicar = () => navegar(`/mi-negocio/${id}/publicar`)

    return (
        <>
            <BarraSuperior variante="negocio" negocio={negocio} activa="panel" />
            <Pagina>
                <div className="panel-negocio__cabecera">
                    <div>
                        <h1 className="panel-negocio__titulo">Publicaciones</h1>
                        <p className="panel-negocio__ayuda">Lo que ofreces en este negocio. Pulsa una para verla, modificarla o eliminarla.</p>
                    </div>
                    <Boton onClick={irAPublicar}>
                        <Icono nombre="mas" /> Agregar publicación
                    </Boton>
                </div>

                <div className="panel-negocio__zona">
                    {cargando && publicaciones.length === 0 && <Cargando />}

                    {error && (
                        <div className="panel-negocio__error">
                            <Alerta mensaje={error} />
                            <Boton onClick={() => cargarPagina(publicaciones.length === 0 ? 1 : pagina + 1)}>
                                Reintentar
                            </Boton>
                        </div>
                    )}

                    {!cargando && !error && publicaciones.length === 0 && (
                        <EstadoVacio mensaje="VAC-05" accion={{ etiqueta: 'Agregar publicación', alPulsar: irAPublicar }} />
                    )}

                    {publicaciones.length > 0 && (
                        <>
                            <div className="rejilla-fichas">
                                {publicaciones.map((p) => (
                                    <TarjetaPublicacion
                                        key={p.id_publicacion}
                                        publicacion={p}
                                        alPulsar={() => navegar(`/mi-negocio/${id}/publicacion/${p.id_publicacion}`)}
                                    />
                                ))}
                            </div>
                            {hayMas && (
                                <div className="panel-negocio__mas">
                                    <Boton variante="contorno" disabled={cargando} onClick={() => cargarPagina(pagina + 1)}>
                                        {cargando ? 'Cargando…' : 'Ver más'}
                                    </Boton>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </Pagina>
        </>
    )
}

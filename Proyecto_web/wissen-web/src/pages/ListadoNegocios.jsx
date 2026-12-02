import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import BarraFiltros from '../components/BarraFiltros'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import EncabezadoSeccion from '../components/estructura/EncabezadoSeccion'
import EstadoVacio from '../components/EstadoVacio'
import TarjetaNegocio from '../components/TarjetaNegocio'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { FILTROS_VACIOS, hayFiltrosActivos } from '../lib/filtros'
import { obtenerMensaje } from '../lib/mensajes'
import { listarCategorias } from '../services/categorias'
import { listarNegocios } from '../services/negocios'
import '../styles/paginas/listado-negocios.css'

// Pantalla 27 · /negocios · todos. Orden: el de registro (lo da el servicio).
export default function ListadoNegocios() {
    const navegar = useNavigate()
    const [filtros, setFiltros] = useState(FILTROS_VACIOS)
    const [categorias, setCategorias] = useState([])
    const [version, setVersion] = useState(0)

    useEffect(() => {
        let activo = true
        listarCategorias().then(({ datos }) => {
            if (activo && datos) setCategorias(datos)
        })
        return () => {
            activo = false
        }
    }, [])

    // Cada cambio de filtros (o «Reintentar») es una solicitud nueva;
    // mientras no llega su respuesta, la página está cargando.
    const solicitud = useMemo(() => ({ filtros, version }), [filtros, version])
    const [resultado, setResultado] = useState({ solicitud: null, lista: [], error: '' })

    useEffect(() => {
        let activo = true
        listarNegocios({
            texto: solicitud.filtros.texto,
            idCategoria: solicitud.filtros.idCategoria || undefined,
        }).then(({ datos, error }) => {
            if (!activo) return
            setResultado({ solicitud, lista: error ? [] : datos, error: error ? obtenerMensaje('SIS-01') : '' })
        })
        return () => {
            activo = false
        }
    }, [solicitud])

    const cargando = resultado.solicitud !== solicitud
    const negocios = cargando ? [] : resultado.lista
    const hayFiltros = hayFiltrosActivos(filtros)

    return (
        <>
            <BarraSuperior variante="catalogo" activa="negocios" />
            <Pagina className="listado-negocios">
                <EncabezadoSeccion titulo="Negocios" apoyo="Conoce a los emprendedores de tu comunidad." />

                <BarraFiltros
                    filtros={filtros}
                    alCambiar={setFiltros}
                    categorias={categorias}
                    conTipo={false}
                    total={cargando || resultado.error ? undefined : negocios.length}
                    marcador="Buscar negocio"
                />

                <div className="listado-negocios__resultados">
                    {cargando && <Cargando />}

                    {!cargando && resultado.error && (
                        <div className="listado-negocios__error">
                            <Alerta mensaje={resultado.error} />
                            <Boton variante="contorno" onClick={() => setVersion((v) => v + 1)}>
                                Reintentar
                            </Boton>
                        </div>
                    )}

                    {!cargando && !resultado.error && negocios.length === 0 && (
                        <EstadoVacio mensaje={hayFiltros ? 'VAC-03' : 'VAC-12'} />
                    )}

                    {negocios.length > 0 && (
                        <div className="rejilla-negocios">
                            {negocios.map((negocio) => (
                                <TarjetaNegocio
                                    key={negocio.id_negocio}
                                    negocio={negocio}
                                    alPulsar={(n) => navegar(`/negocio/${n.id_negocio}`)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </Pagina>
        </>
    )
}

import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import DatoContacto from '../components/DatoContacto'
import Icono from '../components/Icono'
import Tarjeta from '../components/Tarjeta'
import VentanaConfirmacion from '../components/VentanaConfirmacion'
import VentanaOpciones from '../components/VentanaOpciones'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useCarga } from '../lib/useCarga'
import { useNegocioAbierto } from '../lib/useNegocioAbierto'
import { eliminarPublicacion, obtenerPublicacion } from '../services/publicaciones'
import NoEncontrada from './NoEncontrada'
import '../styles/paginas/detalle-publicacion-negocio.css'

const formatoPrecio = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 })

// Pantalla 12 · /mi-negocio/:id/publicacion/:pid · vendedor con el negocio abierto
export default function DetallePublicacionNegocio() {
    const navegar = useNavigate()
    const { pid } = useParams()
    const { id, negocio } = useNegocioAbierto()

    const cargar = useCallback(() => obtenerPublicacion({ idPublicacion: pid }), [pid])
    const { datos: publicacion, error, cargando, recargar } = useCarga(cargar)

    const [ventana, setVentana] = useState(null) // null | 'opciones' | 'eliminar'
    const [errorEliminar, setErrorEliminar] = useState('')
    const [principal, setPrincipal] = useState(0)

    if (!negocio) return null
    if (publicacion && String(publicacion.id_negocio) !== String(id)) return <NoEncontrada codigo="SIS-04" />

    const volver = () => navegar(`/mi-negocio/${id}`)

    async function confirmarEliminar() {
        setErrorEliminar('')
        const { error: errorBorrar } = await eliminarPublicacion({ idPublicacion: pid })
        if (errorBorrar) return setErrorEliminar(errorBorrar)
        volver()
    }

    const imagenes = [...(publicacion?.imagen_publicacion ?? [])].sort((a, b) => a.orden - b.orden)
    const fecha = publicacion
        ? new Date(publicacion.fecha_creacion).toLocaleDateString('es-MX', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            })
        : ''

    return (
        <>
            <BarraSuperior variante="negocio" negocio={negocio} />
            <Pagina>
                <Tarjeta className="detalle-negocio">
                    {cargando && <Cargando />}
                    {error && (
                        <div className="detalle-negocio__error">
                            <Alerta mensaje={error} />
                            <Boton onClick={recargar}>Reintentar</Boton>
                        </div>
                    )}
                    {publicacion && (
                        <div className="rejilla-formulario">
                            <div>
                                <div className="detalle-negocio__imagen">
                                    {imagenes.length > 0 ? (
                                        <img src={imagenes[Math.min(principal, imagenes.length - 1)].url_imagen} alt={publicacion.nombre} />
                                    ) : (
                                        <Icono nombre="imagen" tamano="grande" />
                                    )}
                                </div>
                                {imagenes.length > 1 && (
                                    <ul className="detalle-negocio__miniaturas">
                                        {imagenes.map((imagen, i) => (
                                            <li key={imagen.url_imagen}>
                                                <button
                                                    type="button"
                                                    className={['detalle-negocio__miniatura', i === principal && 'es-activa'].filter(Boolean).join(' ')}
                                                    onClick={() => setPrincipal(i)}
                                                    aria-label={`Ver imagen ${i + 1}`}
                                                >
                                                    <img src={imagen.url_imagen} alt="" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div>
                                <h1 className="detalle-negocio__nombre">{publicacion.nombre}</h1>
                                <p className="detalle-negocio__precio">
                                    <strong>{formatoPrecio.format(publicacion.precio)}</strong>
                                    <span className="detalle-negocio__tipo">{publicacion.tipo}</span>
                                </p>
                                <p className="detalle-negocio__fecha">
                                    <Icono nombre="calendario" tamano="chico" /> Publicado el {fecha}
                                </p>
                                <h2 className="detalle-negocio__subtitulo">Descripción</h2>
                                <p className="detalle-negocio__texto">{publicacion.descripcion}</p>
                                <h2 className="detalle-negocio__subtitulo">Contacto del vendedor</h2>
                                <DatoContacto icono="telefono" nota="Es el teléfono del negocio" valor={negocio.telefono} />
                                <div className="detalle-negocio__acciones">
                                    <Boton variante="opciones" onClick={() => setVentana('opciones')}>
                                        Opciones
                                    </Boton>
                                    <Boton variante="contorno" onClick={volver}>
                                        Salir
                                    </Boton>
                                </div>
                            </div>
                        </div>
                    )}
                </Tarjeta>
            </Pagina>

            {ventana === 'opciones' && (
                <VentanaOpciones
                    alModificar={() => navegar(`/mi-negocio/${id}/publicacion/${pid}/editar`)}
                    alEliminar={() => setVentana('eliminar')}
                    alCancelar={() => setVentana(null)}
                />
            )}
            {ventana === 'eliminar' && (
                <VentanaConfirmacion
                    titulo="¿Eliminar esta publicación?"
                    texto="Se borrarán la publicación y sus imágenes. Esta acción no se puede deshacer."
                    textoConfirmar="Eliminar"
                    peligro
                    contenido={<Alerta mensaje={errorEliminar} />}
                    alConfirmar={confirmarEliminar}
                    alCancelar={() => {
                        setErrorEliminar('')
                        setVentana(null)
                    }}
                />
            )}
        </>
    )
}

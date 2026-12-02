import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteVentanaBase from '../../components/ventanas/ComponenteVentanaBase'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteDatoContacto from '../../components/comunes/ComponenteDatoContacto'
import ComponenteIconoSimbolo from '../../components/comunes/ComponenteIconoSimbolo'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import ComponenteVentanaConfirmacion from '../../components/ventanas/ComponenteVentanaConfirmacion'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { useCarga } from '../../hooks/useCarga'
import { useNegocioAbierto } from '../../hooks/useNegocioAbierto'
import { eliminarPublicacion, obtenerPublicacion } from '../../services/publicaciones'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import '../../styles/paginas/negocio/detalle-publicacion-negocio.css'

const formatoPrecio = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 })

// Pantalla 12 · /mi-negocio/:id/publicacion/:pid · vendedor con el negocio abierto
export default function PaginaDetallePublicacionNegocio() {
    const navegar = useNavigate()
    const { pid } = useParams()
    const { id, negocio } = useNegocioAbierto()

    const cargar = useCallback(() => obtenerPublicacion({ idPublicacion: pid }), [pid])
    const { datos: publicacion, error, cargando, recargar } = useCarga(cargar)

    const [ventana, setVentana] = useState(null) // null | 'opciones' | 'eliminar'
    const [errorEliminar, setErrorEliminar] = useState('')
    const [principal, setPrincipal] = useState(0)

    if (!negocio) return null
    if (publicacion && String(publicacion.id_negocio) !== String(id)) return <PaginaNoEncontrada codigo="SIS-04" />

    const volver = () => navegar(`/mi-negocio/${id}`)

    async function confirmarEliminar() {
        setErrorEliminar('')
        const { error: errorBorrar } = await eliminarPublicacion({ idPublicacion: pid })
        if (errorBorrar) return setErrorEliminar(errorBorrar)
        volver()
    }

    const imagenes = [...(publicacion?.imagen_publicacion ?? [])].sort(
        (imagenA, imagenB) => imagenA.orden - imagenB.orden,
    )
    const fecha = publicacion
        ? new Date(publicacion.fecha_creacion).toLocaleDateString('es-MX', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
          })
        : ''

    return (
        <>
            <ComponenteBarraSuperior variante="negocio" negocio={negocio} />
            <ComponenteEstructuraPagina>
                <ComponenteTarjetaBase className="detalle-negocio">
                    {cargando && <ComponenteIndicadorCargando />}
                    {error && (
                        <div className="detalle-negocio__error">
                            <ComponenteMensajeAlerta mensaje={error} />
                            <ComponenteBotonGeneral onClick={recargar}>Reintentar</ComponenteBotonGeneral>
                        </div>
                    )}
                    {publicacion && (
                        <div className="rejilla-formulario">
                            <div>
                                <div className="detalle-negocio__imagen">
                                    {imagenes.length > 0 ? (
                                        <img
                                            src={imagenes[Math.min(principal, imagenes.length - 1)].url_imagen}
                                            alt={publicacion.nombre}
                                        />
                                    ) : (
                                        <ComponenteIconoSimbolo nombre="imagen" tamano="grande" />
                                    )}
                                </div>
                                {imagenes.length > 1 && (
                                    <ul className="detalle-negocio__miniaturas">
                                        {imagenes.map((imagen, i) => (
                                            <li key={imagen.url_imagen}>
                                                <button
                                                    type="button"
                                                    className={[
                                                        'detalle-negocio__miniatura',
                                                        i === principal && 'es-activa',
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' ')}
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
                                    <ComponenteIconoSimbolo nombre="calendario" tamano="chico" /> Publicado el {fecha}
                                </p>
                                <h2 className="detalle-negocio__subtitulo">Descripción</h2>
                                <p className="detalle-negocio__texto">{publicacion.descripcion}</p>
                                <h2 className="detalle-negocio__subtitulo">Contacto del vendedor</h2>
                                <ComponenteDatoContacto
                                    icono="telefono"
                                    nota="Es el teléfono del negocio"
                                    valor={negocio.telefono}
                                />
                                <div className="detalle-negocio__acciones">
                                    <ComponenteBotonGeneral variante="opciones" onClick={() => setVentana('opciones')}>
                                        Opciones
                                    </ComponenteBotonGeneral>
                                    <ComponenteBotonGeneral variante="contorno" onClick={volver}>
                                        Salir
                                    </ComponenteBotonGeneral>
                                </div>
                            </div>
                        </div>
                    )}
                </ComponenteTarjetaBase>
            </ComponenteEstructuraPagina>

            {ventana === 'opciones' && (
                <ComponenteVentanaBase
                    icono="opciones"
                    tono="morado"
                    titulo="Opciones de la publicación"
                    texto="¿Qué quieres hacer con esta publicación?"
                    alCerrar={() => setVentana(null)}
                >
                    <ComponenteBotonGeneral onClick={() => navegar(`/mi-negocio/${id}/publicacion/${pid}/editar`)}>
                        Modificar
                    </ComponenteBotonGeneral>
                    <ComponenteBotonGeneral variante="peligro" onClick={() => setVentana('eliminar')}>
                        Eliminar
                    </ComponenteBotonGeneral>
                    <ComponenteBotonGeneral variante="contorno" onClick={() => setVentana(null)}>
                        Cancelar
                    </ComponenteBotonGeneral>
                </ComponenteVentanaBase>
            )}
            {ventana === 'eliminar' && (
                <ComponenteVentanaConfirmacion
                    titulo="¿Eliminar esta publicación?"
                    texto="Se borrarán la publicación y sus imágenes. Esta acción no se puede deshacer."
                    textoConfirmar="Eliminar"
                    peligro
                    contenido={<ComponenteMensajeAlerta mensaje={errorEliminar} />}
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

import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ComponenteIndicadorCargando from '../../components/ComponenteIndicadorCargando'
import ComponenteFormularioComentario from '../../components/ComponenteFormularioComentario'
import ComponenteMenuRuta from '../../components/estructura/ComponenteMenuRuta'
import ComponenteTarjetaBase from '../../components/ComponenteTarjetaBase'
import ComponenteVentanaConfirmacion from '../../components/ComponenteVentanaConfirmacion'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteSeccionInformacionPublicacion from '../../components/publicacion/ComponenteSeccionInformacionPublicacion'
import ComponenteSeccionCalificaciones from '../../components/publicacion/ComponenteSeccionCalificaciones'
import ComponenteSeccionComentarios from '../../components/publicacion/ComponenteSeccionComentarios'
import { useAuth } from '../../context/useAuth'
import { varianteComentarioNormal, varianteComentarioPropio } from '../../lib/constantes'
import { useCarga } from '../../lib/useCarga'
import { useComentarios } from '../../lib/useComentarios'
import { crearComentario, eliminarComentario } from '../../services/comentarios'
import { obtenerPublicacion } from '../../services/publicaciones'
import { registrarClicPublicacion, registrarVistaPublicacion } from '../../services/reportes'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import '../../styles/paginas/usuario/detalle-publicacion.css'

// Pantallas 20 y 21 · /publicacion/:id · todos
// El administrador usa DetallePublicacionAdministrador (pantalla 38).
export default function PaginaDetallePublicacion() {
    const { id: idPublicacionRuta } = useParams()
    const navegar = useNavigate()
    const { usuario } = useAuth()
    const idUsuario = usuario?.id_usuario

    const [verAvisoRegistro, setVerAvisoRegistro] = useState(false)
    const [errorEliminarComentario, setErrorEliminarComentario] = useState('')

    // ---- Datos ----
    const pedirPublicacion = useCallback(
        () => obtenerPublicacion({ idPublicacion: idPublicacionRuta }),
        [idPublicacionRuta],
    )
    const {
        datos: publicacion,
        error: errorObtenerPublicacion,
        cargando: cargandoPublicacion,
    } = useCarga(pedirPublicacion)

    const { comentarios, orden, cambiarOrden, recargar: recargarComentarios } = useComentarios(idPublicacionRuta)

    // Una vista por publicacion abierta
    const idVistaContada = useRef(null)
    useEffect(() => {
        if (idVistaContada.current === idPublicacionRuta) return
        idVistaContada.current = idPublicacionRuta
        registrarVistaPublicacion({ idPublicacion: idPublicacionRuta })
    }, [idPublicacionRuta])

    // ---- Estados de la pagina ----
    if (cargandoPublicacion) {
        return (
            <>
                <ComponenteBarraSuperior variante="detalle" />
                <ComponenteEstructuraPagina>
                    <div className="detalle__cargando">
                        <ComponenteIndicadorCargando />
                    </div>
                </ComponenteEstructuraPagina>
            </>
        )
    }

    if (errorObtenerPublicacion || !publicacion) {
        return <PaginaNoEncontrada codigo="SIS-03" />
    }

    const esDueno = Boolean(usuario) && publicacion.negocio?.id_usuario === idUsuario

    // ---- Acciones ----
    async function comentar(textoComentario) {
        const { error: errorCrearComentario } = await crearComentario({
            idPublicacion: publicacion.id_publicacion,
            textoComentario,
        })
        if (errorCrearComentario) return { error: errorCrearComentario }
        recargarComentarios()
        return { error: null }
    }

    async function borrarComentario(comentario) {
        setErrorEliminarComentario('')
        const { error: errorEliminar } = await eliminarComentario({ idComentario: comentario.id_comentario })
        if (errorEliminar) {
            setErrorEliminarComentario(errorEliminar)
            return
        }
        recargarComentarios()
    }

    function obtenerVarianteComentario(comentario) {
        return idUsuario && comentario.id_usuario === idUsuario
            ? varianteComentarioPropio
            : varianteComentarioNormal
    }

    return (
        <>
            <ComponenteBarraSuperior variante="detalle" />
            <ComponenteEstructuraPagina className="detalle">
                <ComponenteMenuRuta pasos={[{ etiqueta: 'Catálogo', a: '/' }, { etiqueta: publicacion.nombre }]} />

                <ComponenteSeccionInformacionPublicacion
                    publicacion={publicacion}
                    rutaBaseNegocio="/negocio"
                    alPulsarContacto={() => registrarClicPublicacion({ idPublicacion: publicacion.id_publicacion })}
                />

                {/* El dueño no califica ni comenta su propia publicación */}
                <ComponenteTarjetaBase className="detalle__opiniones">
                    <ComponenteSeccionCalificaciones
                        idPublicacion={publicacion.id_publicacion}
                        idUsuario={idUsuario}
                        puedeOpinar={!esDueno}
                        alPedirRegistro={() => setVerAvisoRegistro(true)}
                    >
                        <ComponenteFormularioComentario
                            bloqueado={!usuario}
                            alPulsarBloqueado={() => setVerAvisoRegistro(true)}
                            alEnviar={comentar}
                        />
                    </ComponenteSeccionCalificaciones>

                    <ComponenteSeccionComentarios
                        comentarios={comentarios}
                        orden={orden}
                        alCambiarOrden={cambiarOrden}
                        errorAccion={errorEliminarComentario}
                        mensajeSinComentarios="Aún no hay comentarios"
                        obtenerVariante={obtenerVarianteComentario}
                        alEliminar={borrarComentario}
                        alReintentar={recargarComentarios}
                    />
                </ComponenteTarjetaBase>
            </ComponenteEstructuraPagina>

            {verAvisoRegistro && (
                <ComponenteVentanaConfirmacion
                    icono="usuario"
                    tono="azul"
                    titulo="Regístrate para calificar y comentar"
                    texto="Necesitas una cuenta para dejar tu calificación y tu comentario."
                    textoConfirmar="Registrarse"
                    alConfirmar={() => navegar('/registro', { state: { desde: `/publicacion/${idPublicacionRuta}` } })}
                    alCancelar={() => setVerAvisoRegistro(false)}
                />
            )}
        </>
    )
}

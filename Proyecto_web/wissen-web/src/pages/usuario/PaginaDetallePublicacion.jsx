import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteMenuRuta from '../../components/estructura/ComponenteMenuRuta'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import ComponenteVentanaConfirmacion from '../../components/ventanas/ComponenteVentanaConfirmacion'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteSeccionInformacionPublicacion from '../../components/publicacion/ComponenteSeccionInformacionPublicacion'
import ComponenteSeccionCalificaciones from '../../components/publicacion/ComponenteSeccionCalificaciones'
import ComponenteSeccionComentarios from '../../components/publicacion/ComponenteSeccionComentarios'
import { useAuth } from '../../context/useAuth'
import { maximoCaracteresComentario, varianteComentarioNormal, varianteComentarioPropio } from '../../lib/constantes'
import { useCarga } from '../../hooks/useCarga'
import { useComentarios } from '../../hooks/useComentarios'
import { crearComentario, eliminarComentario, modificarComentario } from '../../services/comentarios'
import { obtenerPublicacion } from '../../services/publicaciones'
import { registrarClicPublicacion, registrarVistaPublicacion } from '../../services/reportes'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import { obtenerMensaje } from '../../lib/mensajes'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteIconoSimbolo from '../../components/comunes/ComponenteIconoSimbolo'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/paginas/usuario/detalle-publicacion.css'
import '../../styles/componentes/publicacion/formulario-comentario.css'

const maximoCaracteres = maximoCaracteresComentario

// Cuadro para escribir un comentario. Si está bloqueado (visitante) al tocarlo avisa con alPulsarBloqueado.
// alEnviar es async y devuelve { error }.
function ComponenteFormularioComentario({ alEnviar, bloqueado = false, alPulsarBloqueado }) {
    const [texto, setTexto] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    async function enviar(evento) {
        evento.preventDefault()
        if (bloqueado) {
            alPulsarBloqueado?.()
            return
        }
        if (!texto.trim()) {
            setError(obtenerMensaje('COM-01'))
            return
        }
        setError('')
        setEnviando(true)
        const respuesta = await alEnviar?.(texto.trim())
        setEnviando(false)
        if (respuesta?.error) {
            setError(respuesta.error)
            return
        }
        setTexto('')
    }

    return (
        <form className="formulario-comentario" onSubmit={enviar} noValidate>
            <div
                className={armarClases(['formulario-comentario__cuadro', bloqueado && 'es-bloqueado'])}
                onClick={bloqueado ? alPulsarBloqueado : undefined}
            >
                <textarea
                    className="formulario-comentario__texto"
                    aria-label="Escribe tu comentario"
                    placeholder="Escribe tu comentario"
                    maxLength={maximoCaracteres}
                    value={texto}
                    disabled={bloqueado || enviando}
                    onChange={(evento) => setTexto(evento.target.value)}
                />
                <span className="formulario-comentario__contador">
                    {texto.length}/{maximoCaracteres}
                </span>
            </div>

            <ComponenteMensajeAlerta mensaje={error} />

            <div className="formulario-comentario__acciones">
                {bloqueado ? (
                    <>
                        <ComponenteBotonGeneral variante="secundario" onClick={alPulsarBloqueado}>
                            <ComponenteIconoSimbolo nombre="candado" /> Comentar
                        </ComponenteBotonGeneral>
                        <span className="formulario-comentario__aviso">Regístrate para calificar y comentar</span>
                    </>
                ) : (
                    <ComponenteBotonGeneral type="submit" disabled={enviando}>
                        {enviando ? 'Guardando…' : 'Comentar'}
                    </ComponenteBotonGeneral>
                )}
            </div>
        </form>
    )
}

// /publicacion/:id · todos. El administrador usa PaginaDetallePublicacionAdministrador.
export default function PaginaDetallePublicacion() {
    const { id: idPublicacionRuta } = useParams()
    const navegar = useNavigate()
    const { usuario } = useAuth()
    const idUsuario = usuario?.id_usuario

    const [verAvisoRegistro, setVerAvisoRegistro] = useState(false)
    const [errorEliminarComentario, setErrorEliminarComentario] = useState('')

    // Datos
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

    // Cuenta una vista por publicación abierta
    const idVistaContada = useRef(null)
    useEffect(() => {
        if (idVistaContada.current === idPublicacionRuta) return
        idVistaContada.current = idPublicacionRuta
        registrarVistaPublicacion({ idPublicacion: idPublicacionRuta })
    }, [idPublicacionRuta])

    // Estados de la página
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

    // Acciones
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

    async function editarComentario(comentario, textoComentario) {
        const { error: errorModificar } = await modificarComentario({
            idComentario: comentario.id_comentario,
            textoComentario,
        })
        if (errorModificar) return { error: errorModificar }
        recargarComentarios()
        return { error: null }
    }

    function obtenerVarianteComentario(comentario) {
        return idUsuario && comentario.id_usuario === idUsuario ? varianteComentarioPropio : varianteComentarioNormal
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
                        alEditar={editarComentario}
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

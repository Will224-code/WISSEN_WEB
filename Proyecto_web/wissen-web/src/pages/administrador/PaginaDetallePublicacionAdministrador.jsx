import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ComponenteMensajeAviso from '../../components/comunes/ComponenteMensajeAviso'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteMenuRuta from '../../components/estructura/ComponenteMenuRuta'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import ComponenteVentanaBaja from '../../components/admin/ComponenteVentanaBaja'
import ComponenteZonaBaja from '../../components/admin/ComponenteZonaBaja'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteSeccionInformacionPublicacion from '../../components/publicacion/ComponenteSeccionInformacionPublicacion'
import ComponenteSeccionCalificaciones from '../../components/publicacion/ComponenteSeccionCalificaciones'
import ComponenteSeccionComentarios from '../../components/publicacion/ComponenteSeccionComentarios'
import { varianteComentarioAdministrador } from '../../lib/constantes'
import { obtenerMensaje } from '../../lib/mensajes'
import { obtenerNombreCorto } from '../../lib/nombres'
import { useCarga } from '../../hooks/useCarga'
import { useComentarios } from '../../hooks/useComentarios'
import { darBajaComentario } from '../../services/comentarios'
import { darBajaPublicacion, obtenerPublicacion } from '../../services/publicaciones'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import '../../styles/paginas/usuario/detalle-publicacion.css'

// Pantalla 38 · /admin/publicacion/:id · solo administrador
// Barra morada, sin calificar ni comentar, «Eliminar» en cada comentario y zona de baja de la publicación.
export default function PaginaDetallePublicacionAdministrador() {
    const { id: idPublicacionRuta } = useParams()
    const navegar = useNavigate()

    // Bajas pendientes de confirmar y aviso de exito
    const [bajaPublicacionPendiente, setBajaPublicacionPendiente] = useState(false)
    const [comentarioPorDarDeBaja, setComentarioPorDarDeBaja] = useState(null)
    const [textoAviso, setTextoAviso] = useState('')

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

    const barraSuperior = (
        <ComponenteBarraSuperior variante="administrador-detalle" alVolver={() => navegar('/admin/publicaciones')} />
    )

    if (cargandoPublicacion) {
        return (
            <>
                {barraSuperior}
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

    const nombreAutorComentario = comentarioPorDarDeBaja
        ? obtenerNombreCorto(comentarioPorDarDeBaja.autor) || 'un usuario'
        : ''

    return (
        <>
            {barraSuperior}
            <ComponenteEstructuraPagina className="detalle">
                <ComponenteMenuRuta pasos={[{ etiqueta: 'Publicaciones', a: '/admin/publicaciones' }, { etiqueta: publicacion.nombre }]} />

                <ComponenteSeccionInformacionPublicacion
                    publicacion={publicacion}
                    rutaBaseNegocio="/admin/negocio"
                    mostrarFechaPublicacion
                />

                <ComponenteTarjetaBase className="detalle__opiniones">
                    <ComponenteSeccionCalificaciones
                        idPublicacion={publicacion.id_publicacion}
                        puedeOpinar={false}
                    />

                    <ComponenteSeccionComentarios
                        comentarios={comentarios}
                        orden={orden}
                        alCambiarOrden={cambiarOrden}
                        mensajeSinComentarios={obtenerMensaje('VAC-07')}
                        obtenerVariante={() => varianteComentarioAdministrador}
                        alDarBaja={setComentarioPorDarDeBaja}
                        alReintentar={recargarComentarios}
                    />
                </ComponenteTarjetaBase>

                <ComponenteZonaBaja
                    texto="Se borrarán también sus imágenes, calificaciones y comentarios."
                    textoBoton="Eliminar publicación"
                    alPulsar={() => setBajaPublicacionPendiente(true)}
                />
            </ComponenteEstructuraPagina>

            {bajaPublicacionPendiente && (
                <ComponenteVentanaBaja
                    tipo="publicación"
                    nombre={publicacion.nombre}
                    ejecutar={() => darBajaPublicacion({ idPublicacion: publicacion.id_publicacion })}
                    alTerminar={() => navegar('/admin/publicaciones', { state: { aviso: 'AVI-02' } })}
                    alCancelar={() => setBajaPublicacionPendiente(false)}
                />
            )}

            {comentarioPorDarDeBaja && (
                <ComponenteVentanaBaja
                    tipo="comentario"
                    nombre={`«${comentarioPorDarDeBaja.texto}», de ${nombreAutorComentario}`}
                    ejecutar={() => darBajaComentario({ idComentario: comentarioPorDarDeBaja.id_comentario })}
                    alTerminar={() => {
                        setComentarioPorDarDeBaja(null)
                        setTextoAviso(obtenerMensaje('AVI-02'))
                        recargarComentarios()
                    }}
                    alCancelar={() => setComentarioPorDarDeBaja(null)}
                />
            )}

            <ComponenteMensajeAviso mensaje={textoAviso} alCerrar={() => setTextoAviso('')} />
        </>
    )
}

import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'
import Ruta from '../components/estructura/Ruta'
import Tarjeta from '../components/Tarjeta'
import VentanaBaja from '../components/admin/VentanaBaja'
import ZonaBaja from '../components/admin/ZonaBaja'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import InformacionPublicacion from '../components/publicacion/InformacionPublicacion'
import SeccionCalificaciones from '../components/publicacion/SeccionCalificaciones'
import SeccionComentarios from '../components/publicacion/SeccionComentarios'
import { varianteComentarioAdministrador } from '../lib/constantes'
import { obtenerMensaje } from '../lib/mensajes'
import { obtenerNombreCorto } from '../lib/nombres'
import { useCarga } from '../lib/useCarga'
import { useComentarios } from '../lib/useComentarios'
import { darBajaComentario } from '../services/comentarios'
import { darBajaPublicacion, obtenerPublicacion } from '../services/publicaciones'
import NoEncontrada from './NoEncontrada'
import '../styles/paginas/detalle-publicacion.css'

// Pantalla 38 · /admin/publicacion/:id · solo administrador
// Barra morada, sin calificar ni comentar, «Eliminar» en cada comentario y zona de baja de la publicación.
export default function DetallePublicacionAdministrador() {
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
        <BarraSuperior variante="administrador-detalle" alVolver={() => navegar('/admin/publicaciones')} />
    )

    if (cargandoPublicacion) {
        return (
            <>
                {barraSuperior}
                <Pagina>
                    <div className="detalle__cargando">
                        <Cargando />
                    </div>
                </Pagina>
            </>
        )
    }

    if (errorObtenerPublicacion || !publicacion) {
        return <NoEncontrada codigo="SIS-03" />
    }

    const nombreAutorComentario = comentarioPorDarDeBaja
        ? obtenerNombreCorto(comentarioPorDarDeBaja.autor) || 'un usuario'
        : ''

    return (
        <>
            {barraSuperior}
            <Pagina className="detalle">
                <Ruta pasos={[{ etiqueta: 'Publicaciones', a: '/admin/publicaciones' }, { etiqueta: publicacion.nombre }]} />

                <InformacionPublicacion
                    publicacion={publicacion}
                    rutaBaseNegocio="/admin/negocio"
                    mostrarFechaPublicacion
                />

                <Tarjeta className="detalle__opiniones">
                    <SeccionCalificaciones
                        idPublicacion={publicacion.id_publicacion}
                        puedeOpinar={false}
                    />

                    <SeccionComentarios
                        comentarios={comentarios}
                        orden={orden}
                        alCambiarOrden={cambiarOrden}
                        mensajeSinComentarios={obtenerMensaje('VAC-07')}
                        obtenerVariante={() => varianteComentarioAdministrador}
                        alDarBaja={setComentarioPorDarDeBaja}
                        alReintentar={recargarComentarios}
                    />
                </Tarjeta>

                <ZonaBaja
                    texto="Se borrarán también sus imágenes, calificaciones y comentarios."
                    textoBoton="Eliminar publicación"
                    alPulsar={() => setBajaPublicacionPendiente(true)}
                />
            </Pagina>

            {bajaPublicacionPendiente && (
                <VentanaBaja
                    tipo="publicación"
                    nombre={publicacion.nombre}
                    ejecutar={() => darBajaPublicacion({ idPublicacion: publicacion.id_publicacion })}
                    alTerminar={() => navegar('/admin/publicaciones', { state: { aviso: 'AVI-02' } })}
                    alCancelar={() => setBajaPublicacionPendiente(false)}
                />
            )}

            {comentarioPorDarDeBaja && (
                <VentanaBaja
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

            <Aviso mensaje={textoAviso} alCerrar={() => setTextoAviso('')} />
        </>
    )
}

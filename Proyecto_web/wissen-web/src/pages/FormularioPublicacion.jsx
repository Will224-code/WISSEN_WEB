import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import Tarjeta from '../components/Tarjeta'
import FormularioPublicacionNegocio from '../components/negocio/FormularioPublicacionNegocio'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useCarga } from '../lib/useCarga'
import { useNegocioAbierto } from '../lib/useNegocioAbierto'
import { obtenerPublicacion } from '../services/publicaciones'
import NoEncontrada from './NoEncontrada'
import '../styles/paginas/formulario-publicacion.css'

// Pantallas 10 y 15 · crear (/mi-negocio/:id/publicar) y modificar (/mi-negocio/:id/publicacion/:pid/editar)
// Al modificar, primero se lee la publicacion y despues se muestra el formulario ya relleno.
export default function FormularioPublicacion({ modo = 'crear' }) {
    const editando = modo === 'editar'
    const { pid: idPublicacionRuta } = useParams()
    const { id: idNegocio, negocio } = useNegocioAbierto()

    const pedirPublicacion = useCallback(
        () => (editando
            ? obtenerPublicacion({ idPublicacion: idPublicacionRuta })
            : Promise.resolve({ datos: null, error: null })),
        [editando, idPublicacionRuta],
    )
    const {
        datos: publicacionCargada,
        error: errorCargarPublicacion,
        cargando: cargandoPublicacion,
        recargar: recargarPublicacion,
    } = useCarga(pedirPublicacion)
    const cargandoFormulario = editando && cargandoPublicacion

    if (!negocio) return null

    // Solo se puede modificar una publicacion del negocio abierto
    if (publicacionCargada && String(publicacionCargada.id_negocio) !== String(idNegocio)) {
        return <NoEncontrada codigo="SIS-04" />
    }

    return (
        <>
            <BarraSuperior variante="negocio" negocio={negocio} />
            <Pagina>
                {cargandoFormulario && (
                    <Tarjeta className="formulario-publicacion">
                        <Cargando />
                    </Tarjeta>
                )}

                {errorCargarPublicacion && (
                    <Tarjeta className="formulario-publicacion">
                        <div className="formulario-publicacion__error">
                            <Alerta mensaje={errorCargarPublicacion} />
                            <Boton onClick={recargarPublicacion}>Reintentar</Boton>
                        </div>
                    </Tarjeta>
                )}

                {!cargandoFormulario && !errorCargarPublicacion && (
                    <FormularioPublicacionNegocio negocio={negocio} publicacionInicial={publicacionCargada} />
                )}
            </Pagina>
        </>
    )
}

import { useCallback } from 'react'
import ComponenteIndicadorCargando from '../comunes/ComponenteIndicadorCargando'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteEtiquetaTexto from '../comunes/ComponenteEtiquetaTexto'
import ComponenteMenuRuta from '../estructura/ComponenteMenuRuta'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteGraficaDias from './ComponenteGraficaDias'
import ComponenteIndicadoresReporte from './ComponenteIndicadoresReporte'
import ComponenteSelectorMes from './ComponenteSelectorMes'
import PaginaNoEncontrada from '../../pages/PaginaNoEncontrada'
import { useCarga } from '../../hooks/useCarga'
import { useReporte } from '../../hooks/useReporte'
import { formatearFecha } from '../../lib/formato/formatoFecha'
import { completarDiasDelMes, sumarTotales } from '../../lib/reportes/calculosReporte'
import { obtenerEtiquetaMes } from '../../lib/reportes/meses'
import { obtenerPublicacion } from '../../services/publicaciones'
import { obtenerResumenPublicacion } from '../../services/reportes'
import '../../styles/paginas/negocio/reporte-publicacion.css'

// La imagen principal es la de orden menor.
function obtenerImagenPrincipal(imagenes) {
    if (!imagenes || imagenes.length === 0) return null
    return [...imagenes].sort((imagenA, imagenB) => imagenA.orden - imagenB.orden)[0].url_imagen || null
}

// Reporte de una publicación en un mes, día por día. Lo usan el vendedor y el administrador.
// pasosRuta son las migas de pan, alVolver regresa a la lista de reportes y textoVolver dice a dónde.
// Con idNegocio, si la publicación es de otro negocio muestra [sin permiso].
export default function ComponenteSeccionReportePublicacion({
    idPublicacion,
    idNegocio,
    pasosRuta,
    alVolver,
    textoVolver,
}) {
    const pedirPublicacion = useCallback(() => obtenerPublicacion({ idPublicacion }), [idPublicacion])
    const publicacion = useCarga(pedirPublicacion)
    const { filas, cargando, error, recargar, mes, cambiarMes } = useReporte(obtenerResumenPublicacion, {
        idPublicacion,
    })

    if (publicacion.cargando) return <ComponenteIndicadorCargando />

    if (publicacion.error || !publicacion.datos) return <PaginaNoEncontrada codigo="SIS-03" />

    const datos = publicacion.datos
    if (idNegocio && String(datos.id_negocio) !== String(idNegocio)) return <PaginaNoEncontrada codigo="SIS-04" />

    const imagen = obtenerImagenPrincipal(datos.imagen_publicacion)

    return (
        <div className="reporte-publicacion">
            <div className="reporte-publicacion__navegacion">
                <ComponenteBotonGeneral variante="contorno" chico onClick={alVolver}>
                    <ComponenteIconoSimbolo nombre="atras" /> {textoVolver}
                </ComponenteBotonGeneral>
                <ComponenteMenuRuta pasos={pasosRuta(datos.nombre)} />
            </div>

            <div className="reporte-publicacion__cabecera">
                <div className="reporte-publicacion__identidad">
                    <span className="reporte-publicacion__imagen">
                        {imagen ? (
                            <img src={imagen} alt="" />
                        ) : (
                            <ComponenteIconoSimbolo nombre="imagen" tamano="grande" />
                        )}
                    </span>
                    <div>
                        <h2 className="reporte-publicacion__titulo">{datos.nombre}</h2>
                        <div className="reporte-publicacion__datos">
                            {datos.negocio?.nombre && <span>{datos.negocio.nombre} · </span>}
                            <ComponenteEtiquetaTexto variante="categoria">
                                {datos.tipo || 'Producto'}
                            </ComponenteEtiquetaTexto>
                            {datos.fecha_creacion && (
                                <span> · Publicada el {formatearFecha(datos.fecha_creacion)}</span>
                            )}
                        </div>
                    </div>
                </div>
                <ComponenteSelectorMes mes={mes} alCambiar={cambiarMes} />
            </div>

            {cargando && <ComponenteIndicadorCargando />}

            {!cargando && error && (
                <div className="reporte-publicacion__error">
                    <ComponenteMensajeAlerta mensaje={error} />
                    <ComponenteBotonGeneral variante="contorno" onClick={recargar}>
                        Reintentar
                    </ComponenteBotonGeneral>
                </div>
            )}

            {!cargando && !error && (
                <>
                    <ComponenteIndicadoresReporte totales={sumarTotales(filas)} />
                    <ComponenteTarjetaBase>
                        <h3 className="reporte-publicacion__subtitulo">
                            Actividad de cada día en {obtenerEtiquetaMes(mes).toLowerCase()}
                        </h3>
                        <ComponenteGraficaDias dias={completarDiasDelMes(filas, mes)} />
                    </ComponenteTarjetaBase>
                </>
            )}
        </div>
    )
}

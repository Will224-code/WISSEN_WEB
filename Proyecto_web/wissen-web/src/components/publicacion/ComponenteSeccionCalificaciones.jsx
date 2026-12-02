import { useCallback, useState } from 'react'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteSelectorEstrellas from './ComponenteSelectorEstrellas'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import { useCarga } from '../../hooks/useCarga'
import { calificarPublicacion, obtenerMiCalificacion, obtenerPromedioPublicacion } from '../../services/calificaciones'
import '../../styles/paginas/usuario/detalle-publicacion.css'

// Promedio de estrellas y, si puede opinar, la calificación de quien la ve.
// El administrador y el dueño del negocio solo ven el promedio.
export default function ComponenteSeccionCalificaciones({
    idPublicacion,
    idUsuario,
    puedeOpinar,
    alPedirRegistro,
    children,
}) {
    const esVisitante = !idUsuario

    const [eleccionActual, setEleccionActual] = useState(null)
    const [errorCalificar, setErrorCalificar] = useState('')

    const pedirPromedio = useCallback(() => obtenerPromedioPublicacion({ idPublicacion }), [idPublicacion])
    const { datos: promedioPublicacion, recargar: recargarPromedio } = useCarga(pedirPromedio)

    const pedirMiCalificacion = useCallback(
        () => (idUsuario ? obtenerMiCalificacion({ idPublicacion }) : Promise.resolve({ datos: null, error: null })),
        [idPublicacion, idUsuario],
    )
    const { datos: miCalificacion } = useCarga(pedirMiCalificacion)

    // Mi calificación: la que acabo de elegir en esta publicación o, si no, la que ya tenía guardada
    let valorMiCalificacion = 0
    if (eleccionActual && eleccionActual.idPublicacion === idPublicacion) {
        valorMiCalificacion = eleccionActual.estrellas
    } else if (miCalificacion && miCalificacion.estrellas) {
        valorMiCalificacion = miCalificacion.estrellas
    }

    // Promedio y cantidad de calificaciones, en cero mientras no lleguen los datos
    let valorPromedio = 0
    let cantidadCalificaciones = 0
    if (promedioPublicacion) {
        valorPromedio = promedioPublicacion.promedio || 0
        cantidadCalificaciones = promedioPublicacion.cantidad || 0
    }

    async function calificar(estrellas) {
        if (esVisitante) {
            alPedirRegistro()
            return
        }
        setErrorCalificar('')
        setEleccionActual({ idPublicacion, estrellas })
        const { error: errorCalificarPublicacion } = await calificarPublicacion({ idPublicacion, estrellas })
        if (errorCalificarPublicacion) {
            setEleccionActual(null)
            setErrorCalificar(errorCalificarPublicacion)
            return
        }
        recargarPromedio()
    }

    return (
        <section>
            <h2 className="detalle__subtitulo">Calificaciones</h2>
            <div className="detalle__promedio">
                <b className="detalle__promedio-numero">{valorPromedio.toFixed(1)}</b>
                <div>
                    <ComponenteSelectorEstrellas valor={valorPromedio} />
                    <div className="detalle__nota">
                        {cantidadCalificaciones} {cantidadCalificaciones === 1 ? 'calificación' : 'calificaciones'}
                    </div>
                </div>
            </div>

            {puedeOpinar && (
                <>
                    <p className="detalle__mi-calificacion">
                        Tu calificación{' '}
                        {esVisitante ? (
                            <ComponenteIconoSimbolo nombre="candado" tamano="chico" />
                        ) : (
                            <span className="detalle__nota">(puedes cambiarla)</span>
                        )}
                    </p>
                    <ComponenteSelectorEstrellas
                        modo="seleccion"
                        valor={valorMiCalificacion}
                        alElegir={calificar}
                        etiqueta="Tu calificación"
                    />
                    <ComponenteMensajeAlerta mensaje={errorCalificar} />
                    {children}
                </>
            )}
        </section>
    )
}

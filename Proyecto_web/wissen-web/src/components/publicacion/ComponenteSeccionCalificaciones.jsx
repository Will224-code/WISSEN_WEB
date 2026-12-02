import { useCallback, useState } from 'react'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteSelectorEstrellas from './ComponenteSelectorEstrellas'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import { useCarga } from '../../hooks/useCarga'
import { calificarPublicacion, obtenerMiCalificacion, obtenerPromedioPublicacion } from '../../services/calificaciones'
import '../../styles/paginas/usuario/detalle-publicacion.css'

// Promedio de estrellas de la publicacion y, si puede opinar, la calificacion de quien la ve.
// idUsuario: quien tiene la sesion (undefined si es visitante)
// puedeOpinar: el administrador y el dueno solo ven el promedio
// alPedirRegistro(): el visitante quiso calificar
// children: se muestra debajo de las estrellas (el formulario de comentario)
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

    const valorMiCalificacion =
        eleccionActual?.idPublicacion === idPublicacion ? eleccionActual.estrellas : (miCalificacion?.estrellas ?? 0)
    const valorPromedio = promedioPublicacion?.promedio ?? 0
    const cantidadCalificaciones = promedioPublicacion?.cantidad ?? 0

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

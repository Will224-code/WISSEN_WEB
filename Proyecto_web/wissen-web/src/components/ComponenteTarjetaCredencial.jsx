import { primeraDeCadaRed } from '../lib/redes'
import { enlaceWhatsApp } from '../lib/whatsapp'
import ComponenteBotonRed from './ComponenteBotonRed'
import ComponenteEtiquetaTexto from './ComponenteEtiquetaTexto'
import ComponenteImagenNegocio from './ComponenteImagenNegocio'
import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../styles/componentes/negocio/credencial.css'

// Cabecera del negocio con forma de credencial (.credencial del boceto).
// negocio: fila de obtenerNegocio (con categoria y red_social_negocio)
export default function ComponenteTarjetaCredencial({ negocio }) {
    if (!negocio) return null

    const enlace = enlaceWhatsApp(negocio.telefono)
    // Solo el primer enlace de cada red (decisión 9.1)
    const redes = primeraDeCadaRed(negocio.red_social_negocio)

    return (
        <section className="credencial">
            <div className="credencial__franja">
                CREDENCIAL DE NEGOCIO
                <i aria-hidden="true" />
            </div>

            <div className="credencial__cuerpo">
                <ComponenteImagenNegocio foto={negocio.foto_negocio} tamano="grande" className="credencial__foto" />

                <div className="credencial__datos">
                    <h1 className="credencial__nombre">{negocio.nombre}</h1>
                    {negocio.categoria?.nombre && (
                        <ComponenteEtiquetaTexto variante="categoria" menta>
                            {negocio.categoria.nombre}
                        </ComponenteEtiquetaTexto>
                    )}
                    <p className="credencial__descripcion">
                        {negocio.descripcion || 'Este negocio aún no tiene descripción.'}
                    </p>

                    <div className="credencial__contacto">
                        <div>
                            <div className="credencial__etiqueta">Teléfono · WhatsApp</div>
                            {enlace ? (
                                <a className="credencial__whatsapp" href={enlace} target="_blank" rel="noreferrer">
                                    <ComponenteIconoSimbolo nombre="telefono" tamano="chico" /> {negocio.telefono}
                                </a>
                            ) : (
                                <span className="credencial__suave">Sin teléfono</span>
                            )}
                        </div>
                        <div>
                            <div className="credencial__etiqueta">Redes sociales</div>
                            {redes.length > 0 ? (
                                <div className="credencial__redes">
                                    {redes.map((redNegocio) => (
                                        <ComponenteBotonRed key={redNegocio.red} red={redNegocio.red} enlace={redNegocio.enlace} />
                                    ))}
                                </div>
                            ) : (
                                <span className="credencial__suave">Sin redes sociales</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

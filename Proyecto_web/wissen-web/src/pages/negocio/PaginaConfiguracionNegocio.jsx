import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteBotonRed from '../../components/negocio/ComponenteBotonRed'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteEtiquetaTexto from '../../components/comunes/ComponenteEtiquetaTexto'
import ComponenteImagenNegocio from '../../components/negocio/ComponenteImagenNegocio'
import ComponenteIconoSimbolo from '../../components/comunes/ComponenteIconoSimbolo'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import ComponenteVentanaConfirmacion from '../../components/ventanas/ComponenteVentanaConfirmacion'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { useAuth } from '../../context/useAuth'
import { obtenerMensaje } from '../../lib/mensajes'
import { primeraDeCadaRed } from '../../lib/redes'
import { useCarga } from '../../hooks/useCarga'
import { useNegocioAbierto } from '../../hooks/useNegocioAbierto'
import { obtenerNegocio } from '../../services/negocios'
import '../../styles/paginas/negocio/configuracion-negocio.css'

// Pantalla 16 · /mi-negocio/:id/configuracion · vendedor con el negocio abierto
// «Modificar» (pantalla 17) está recortada: el botón no se muestra.
export default function PaginaConfiguracionNegocio() {
    const navegar = useNavigate()
    const { usuario, cerrarNegocio } = useAuth()
    const { id, negocio } = useNegocioAbierto()

    const cargar = useCallback(() => obtenerNegocio({ idNegocio: id }), [id])
    const { datos, error, cargando, recargar } = useCarga(cargar)
    const [preguntarSalida, setPreguntarSalida] = useState(false)

    if (!negocio) return null

    function salirDelNegocio() {
        // Primero cambia de página y luego cierra el negocio, para que el guardia
        // de /mi-negocio no mande a «Ingreso al negocio».
        navegar('/perfil')
        cerrarNegocio()
    }

    const dueno = [usuario?.nombre, usuario?.apellido_paterno, usuario?.apellido_materno].filter(Boolean).join(' ')
    // Solo el primer enlace de cada red (decisión 9.1)
    const redes = primeraDeCadaRed(datos?.red_social_negocio)

    return (
        <>
            <ComponenteBarraSuperior variante="negocio" negocio={negocio} activa="configuracion" />
            <ComponenteEstructuraPagina>
                <ComponenteTarjetaBase className="configuracion-negocio">
                    {cargando && <ComponenteIndicadorCargando />}

                    {error && (
                        <div className="configuracion-negocio__error">
                            <ComponenteMensajeAlerta mensaje={obtenerMensaje('SIS-01')} />
                            <ComponenteBotonGeneral variante="contorno" onClick={recargar}>
                                Reintentar
                            </ComponenteBotonGeneral>
                        </div>
                    )}

                    {datos && (
                        <>
                            <div className="configuracion-negocio__cabecera">
                                <ComponenteImagenNegocio foto={datos.foto_negocio} tamano="grande" />
                                <div className="configuracion-negocio__identidad">
                                    <h1 className="configuracion-negocio__nombre">{datos.nombre}</h1>
                                    <p className="configuracion-negocio__dueno">
                                        {dueno && <>Dueño: {dueno} · </>}
                                        <span className="configuracion-negocio__telefono">
                                            <ComponenteIconoSimbolo nombre="telefono" tamano="chico" />{' '}
                                            {datos.telefono || 'Sin teléfono'}
                                        </span>
                                    </p>
                                    {datos.categoria?.nombre && (
                                        <ComponenteEtiquetaTexto variante="categoria" menta>
                                            {datos.categoria.nombre}
                                        </ComponenteEtiquetaTexto>
                                    )}
                                </div>
                            </div>

                            <div className="configuracion-negocio__bloques">
                                <section>
                                    <h2 className="configuracion-negocio__subtitulo">Descripción</h2>
                                    <p className="configuracion-negocio__suave">
                                        {datos.descripcion || 'Este negocio aún no tiene descripción.'}
                                    </p>
                                </section>
                                <section>
                                    <h2 className="configuracion-negocio__subtitulo">Redes sociales</h2>
                                    {redes.length > 0 ? (
                                        <div className="configuracion-negocio__redes">
                                            {redes.map((redNegocio) => (
                                                <ComponenteBotonRed
                                                    key={redNegocio.red}
                                                    red={redNegocio.red}
                                                    enlace={redNegocio.enlace}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="configuracion-negocio__suave">Sin redes sociales</p>
                                    )}
                                </section>
                            </div>

                            <div className="configuracion-negocio__salir">
                                <div>
                                    <strong>Salir del negocio</strong>
                                    <p className="configuracion-negocio__suave">Vuelves a tu cuenta de usuario.</p>
                                </div>
                                <ComponenteBotonGeneral
                                    variante="contorno-peligro"
                                    onClick={() => setPreguntarSalida(true)}
                                >
                                    <ComponenteIconoSimbolo nombre="salir" /> Salir del negocio
                                </ComponenteBotonGeneral>
                            </div>

                            <div className="configuracion-negocio__modificar">
                                <ComponenteBotonGeneral
                                    onClick={() => navegar(`/mi-negocio/${datos.id_negocio}/configuracion/editar`)}
                                >
                                    Modificar
                                </ComponenteBotonGeneral>
                            </div>
                        </>
                    )}
                </ComponenteTarjetaBase>
            </ComponenteEstructuraPagina>

            {preguntarSalida && (
                <ComponenteVentanaConfirmacion
                    icono="salir"
                    tono="azul"
                    titulo="¿Quieres salir del negocio?"
                    texto="Sales del panel del negocio y vuelves a tu cuenta de usuario."
                    textoConfirmar="Salir del negocio"
                    alConfirmar={salirDelNegocio}
                    alCancelar={() => setPreguntarSalida(false)}
                />
            )}
        </>
    )
}

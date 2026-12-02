import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../formularios/ComponenteCampoFormulario'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteImagenNegocio from '../negocio/ComponenteImagenNegocio'
import ComponenteIndicadorCargando from '../comunes/ComponenteIndicadorCargando'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteMensajeAviso from '../comunes/ComponenteMensajeAviso'
import ComponenteMensajeVacio from '../comunes/ComponenteMensajeVacio'
import ComponenteMenuOpciones from '../comunes/ComponenteMenuOpciones'
import ComponenteVentanaConfirmacion from '../ventanas/ComponenteVentanaConfirmacion'
import { obtenerMensaje } from '../../lib/mensajes'
import { useCarga } from '../../hooks/useCarga'
import { eliminarNegocio, listarMisNegocios } from '../../services/negocios'
import ComponenteSelectorOpcion from '../formularios/ComponenteSelectorOpcion'
import ComponenteVentanaBase from '../ventanas/ComponenteVentanaBase'
import '../../styles/componentes/negocio/fila-negocio.css'
import '../../styles/paginas/usuario/mi-perfil.css'
import '../../styles/componentes/ventanas/ventana.css'

// Pasos del flujo de eliminar un negocio: sin flujo → elegir el negocio → confirmar con su contrasena
const pasoElegirNegocio = 'elegir'
const pasoConfirmarEliminacion = 'confirmar'

// Ventana para elegir una opción de una lista y continuar.
// opciones: [{ valor, etiqueta }] · alContinuar(valor) · alCancelar()
function ComponenteVentanaEleccion({
    icono = 'tienda',
    tono = 'azul',
    titulo,
    texto,
    opciones,
    textoContinuar = 'Continuar',
    alContinuar,
    alCancelar,
}) {
    const [elegida, setElegida] = useState('')
    const nombre = 'eleccion-' + titulo

    return (
        <ComponenteVentanaBase
            icono={icono}
            tono={tono}
            titulo={titulo}
            texto={texto}
            alCerrar={alCancelar}
            contenido={
                <div className="ventana-eleccion" role="radiogroup" aria-label={titulo}>
                    {opciones.map((opcion) => (
                        <ComponenteSelectorOpcion
                            key={opcion.valor}
                            nombre={nombre}
                            valor={String(opcion.valor)}
                            marcada={elegida === String(opcion.valor)}
                            alCambiar={setElegida}
                        >
                            {opcion.etiqueta}
                        </ComponenteSelectorOpcion>
                    ))}
                </div>
            }
        >
            <ComponenteBotonGeneral disabled={!elegida} onClick={() => alContinuar?.(elegida)}>
                {textoContinuar}
            </ComponenteBotonGeneral>
            <ComponenteBotonGeneral variante="contorno" onClick={alCancelar}>
                Cancelar
            </ComponenteBotonGeneral>
        </ComponenteVentanaBase>
    )
}

// Lista de los negocios del usuario con el menu para anadir uno o eliminar uno.
export default function ComponenteSeccionMisNegocios() {
    const navegar = useNavigate()
    const { datos: misNegocios, error, cargando, recargar } = useCarga(listarMisNegocios)

    const [pasoEliminar, setPasoEliminar] = useState(null)
    const [idNegocioElegido, setIdNegocioElegido] = useState('')
    const [contrasenaNegocio, setContrasenaNegocio] = useState('')
    const [errorEliminar, setErrorEliminar] = useState('')
    const [textoAviso, setTextoAviso] = useState('')

    const listaNegocios = misNegocios ?? []
    const negocioElegido = listaNegocios.find((negocio) => String(negocio.id_negocio) === idNegocioElegido)

    function cerrarFlujoEliminar() {
        setPasoEliminar(null)
        setIdNegocioElegido('')
        setContrasenaNegocio('')
        setErrorEliminar('')
    }

    async function confirmarEliminar() {
        setErrorEliminar('')
        if (!contrasenaNegocio) {
            setErrorEliminar(obtenerMensaje('FRM-01', { campo: 'Contraseña' }))
            return
        }
        const { error: errorEliminarNegocio } = await eliminarNegocio({
            idNegocio: negocioElegido.id_negocio,
            contrasenaNegocio: contrasenaNegocio,
        })
        if (errorEliminarNegocio) {
            setErrorEliminar(errorEliminarNegocio)
            return
        }
        cerrarFlujoEliminar()
        setTextoAviso(obtenerMensaje('AVI-01'))
        recargar()
    }

    const opcionesMenu = [{ etiqueta: 'Añadir un negocio', alPulsar: () => navegar('/negocio/nuevo') }]
    if (listaNegocios.length > 0) {
        opcionesMenu.push({
            etiqueta: 'Eliminar un negocio',
            alPulsar: () => setPasoEliminar(pasoElegirNegocio),
            peligro: true,
        })
    }

    return (
        <>
            <section className="mi-perfil__negocios" aria-labelledby="titulo-negocios">
                <div className="mi-perfil__cabecera">
                    <h2 id="titulo-negocios" className="mi-perfil__subtitulo">
                        Mis negocios
                    </h2>
                    <ComponenteMenuOpciones opciones={opcionesMenu} etiqueta="Opciones de negocios" />
                </div>

                <div className="mi-perfil__zona">
                    {cargando && <ComponenteIndicadorCargando />}
                    {error && (
                        <div className="mi-perfil__error">
                            <ComponenteMensajeAlerta mensaje={error} />
                            <ComponenteBotonGeneral onClick={recargar}>Reintentar</ComponenteBotonGeneral>
                        </div>
                    )}
                    {!cargando && !error && listaNegocios.length === 0 && (
                        <ComponenteMensajeVacio
                            mensaje="VAC-04"
                            accion={{ etiqueta: 'Añadir un negocio', alPulsar: () => navegar('/negocio/nuevo') }}
                        />
                    )}
                    {listaNegocios.length > 0 && (
                        <ul className="mi-perfil__filas">
                            {listaNegocios.map((negocio) => (
                                <li key={negocio.id_negocio}>
                                    <button
                                        type="button"
                                        className="fila-negocio fila-negocio--boton"
                                        onClick={() => navegar(`/mi-negocio/${negocio.id_negocio}/entrar`)}
                                    >
                                        <ComponenteImagenNegocio foto={negocio.foto_negocio} />
                                        <span className="fila-negocio__datos">
                                            <span className="fila-negocio__nombre">{negocio.nombre}</span>
                                            {negocio.categoria?.nombre && (
                                                <span className="fila-negocio__categoria">
                                                    {negocio.categoria.nombre}
                                                </span>
                                            )}
                                        </span>
                                        <ComponenteIconoSimbolo nombre="siguiente" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>

            {pasoEliminar === pasoElegirNegocio && (
                <ComponenteVentanaEleccion
                    titulo="¿Qué negocio quieres eliminar?"
                    texto="Elige el negocio que se va a eliminar."
                    opciones={listaNegocios.map((negocio) => ({ valor: negocio.id_negocio, etiqueta: negocio.nombre }))}
                    alContinuar={(valor) => {
                        setIdNegocioElegido(valor)
                        setPasoEliminar(pasoConfirmarEliminacion)
                    }}
                    alCancelar={cerrarFlujoEliminar}
                />
            )}

            {pasoEliminar === pasoConfirmarEliminacion && negocioElegido && (
                <ComponenteVentanaConfirmacion
                    titulo={`Eliminar «${negocioElegido.nombre}»`}
                    texto="Se borrarán el negocio y todas sus publicaciones. Esta acción no se puede deshacer. Escribe la contraseña del negocio para confirmar."
                    textoConfirmar="Eliminar negocio"
                    peligro
                    contenido={
                        <>
                            <ComponenteCampoFormulario
                                etiqueta="Contraseña del negocio"
                                tipo="contrasena"
                                placeholder="••••••••"
                                autoComplete="off"
                                value={contrasenaNegocio}
                                onChange={(evento) => setContrasenaNegocio(evento.target.value)}
                                aria-invalid={errorEliminar ? 'true' : undefined}
                            />
                            <ComponenteMensajeAlerta mensaje={errorEliminar} />
                        </>
                    }
                    alConfirmar={confirmarEliminar}
                    alCancelar={cerrarFlujoEliminar}
                />
            )}

            <ComponenteMensajeAviso mensaje={textoAviso} alCerrar={() => setTextoAviso('')} />
        </>
    )
}

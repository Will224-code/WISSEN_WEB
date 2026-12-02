import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../components/ComponenteMensajeAlerta'
import ComponenteMensajeAviso from '../components/ComponenteMensajeAviso'
import ComponenteImagenAvatar from '../components/ComponenteImagenAvatar'
import ComponenteBotonGeneral from '../components/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../components/ComponenteCampoFormulario'
import ComponenteIndicadorCargando from '../components/ComponenteIndicadorCargando'
import ComponenteMensajeVacio from '../components/ComponenteMensajeVacio'
import ComponenteFilaNegocio from '../components/ComponenteFilaNegocio'
import ComponenteMenuOpciones from '../components/ComponenteMenuOpciones'
import ComponenteTarjetaBase from '../components/ComponenteTarjetaBase'
import ComponenteVentanaConfirmacion from '../components/ComponenteVentanaConfirmacion'
import ComponenteVentanaEleccion from '../components/ComponenteVentanaEleccion'
import ComponenteBarraSuperior from '../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../components/estructura/ComponenteEstructuraPagina'
import { useAuth } from '../context/useAuth'
import { obtenerMensaje } from '../lib/mensajes'
import { obtenerNombreCompleto } from '../lib/nombres'
import { useCarga } from '../lib/useCarga'
import { eliminarNegocio, listarMisNegocios } from '../services/negocios'
import '../styles/paginas/mi-perfil.css'

// Pantalla 5 · /perfil · usuario con sesión
export default function PaginaMiPerfil() {
    const navegar = useNavigate()
    const { usuario, salir, cerrarNegocio } = useAuth()
    const { datos: negocios, error, cargando, recargar } = useCarga(listarMisNegocios)

    // Estar en «Mi perfil» significa estar fuera de cualquier negocio
    useEffect(() => {
        cerrarNegocio()
    }, [cerrarNegocio])

    // Flujo de eliminar: null → 'elegir' → 'confirmar'
    const [paso, setPaso] = useState(null)
    const [idElegido, setIdElegido] = useState('')
    const [contrasena, setContrasena] = useState('')
    const [errorEliminar, setErrorEliminar] = useState('')
    const [aviso, setAviso] = useState('')
    const [errorSalir, setErrorSalir] = useState('')

    const nombreCompletoUsuario = obtenerNombreCompleto(usuario)
    const listaNegocios = negocios ?? []
    const negocioElegido = listaNegocios.find((negocioDeLista) => String(negocioDeLista.id_negocio) === idElegido)

    async function cerrarSesion() {
        setErrorSalir('')
        const { error: errorCerrar } = await salir()
        if (errorCerrar) return setErrorSalir(errorCerrar)
        navegar('/entrar')
    }

    function cerrarFlujo() {
        setPaso(null)
        setIdElegido('')
        setContrasena('')
        setErrorEliminar('')
    }

    async function confirmarEliminar() {
        setErrorEliminar('')
        if (!contrasena) {
            setErrorEliminar(obtenerMensaje('FRM-01', { campo: 'Contraseña' }))
            return
        }
        const { error: errorBorrar } = await eliminarNegocio({
            idNegocio: negocioElegido.id_negocio,
            contrasenaNegocio: contrasena,
        })
        if (errorBorrar) {
            setErrorEliminar(errorBorrar)
            return
        }
        cerrarFlujo()
        setAviso(obtenerMensaje('AVI-01'))
        recargar()
    }

    const opcionesMenu = [{ etiqueta: 'Añadir un negocio', alPulsar: () => navegar('/negocio/nuevo') }]
    if (listaNegocios.length > 0) {
        opcionesMenu.push({ etiqueta: 'Eliminar un negocio', alPulsar: () => setPaso('elegir'), peligro: true })
    }

    const datosPerfil = [
        ['Matrícula', usuario.matricula],
        ['Carrera', usuario.licenciatura],
        ['Semestre', usuario.semestre],
        ['Edad', usuario.edad],
    ]

    return (
        <>
            <ComponenteBarraSuperior variante="perfil" />
            <ComponenteEstructuraPagina>
                <div className="mi-perfil">
                    <ComponenteTarjetaBase className="mi-perfil__datos">
                        <ComponenteImagenAvatar foto={usuario.foto_perfil || undefined} tamano="grande" />
                        <div className="mi-perfil__identidad">
                            <h1 className="mi-perfil__nombre">{nombreCompletoUsuario}</h1>
                            <dl className="mi-perfil__lista">
                                {datosPerfil.map(([etiqueta, valor]) => (
                                    <div key={etiqueta} className="mi-perfil__dato">
                                        <dt>{etiqueta}</dt>
                                        <dd>{valor ?? '—'}</dd>
                                    </div>
                                ))}
                            </dl>
                            <div className="mi-perfil__acciones">
                                <ComponenteBotonGeneral variante="suave" onClick={() => navegar('/perfil/editar')}>
                                    Editar información
                                </ComponenteBotonGeneral>
                                <ComponenteBotonGeneral variante="contorno-peligro" onClick={cerrarSesion}>
                                    Cerrar sesión
                                </ComponenteBotonGeneral>
                            </div>
                            <ComponenteMensajeAlerta mensaje={errorSalir} />
                        </div>
                    </ComponenteTarjetaBase>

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
                                    {listaNegocios.map((negocioDeLista) => (
                                        <li key={negocioDeLista.id_negocio}>
                                            <ComponenteFilaNegocio negocio={negocioDeLista} alPulsar={() => navegar(`/mi-negocio/${negocioDeLista.id_negocio}/entrar`)} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                </div>
            </ComponenteEstructuraPagina>

            {paso === 'elegir' && (
                <ComponenteVentanaEleccion
                    titulo="¿Qué negocio quieres eliminar?"
                    texto="Elige el negocio que se va a eliminar."
                    opciones={listaNegocios.map((negocioDeLista) => ({ valor: negocioDeLista.id_negocio, etiqueta: negocioDeLista.nombre }))}
                    alContinuar={(valor) => {
                        setIdElegido(valor)
                        setPaso('confirmar')
                    }}
                    alCancelar={cerrarFlujo}
                />
            )}

            {paso === 'confirmar' && negocioElegido && (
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
                                value={contrasena}
                                onChange={(evento) => setContrasena(evento.target.value)}
                                aria-invalid={errorEliminar ? 'true' : undefined}
                            />
                            <ComponenteMensajeAlerta mensaje={errorEliminar} />
                        </>
                    }
                    alConfirmar={confirmarEliminar}
                    alCancelar={cerrarFlujo}
                />
            )}

            <ComponenteMensajeAviso mensaje={aviso} alCerrar={() => setAviso('')} />
        </>
    )
}

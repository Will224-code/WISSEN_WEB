import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Aviso from '../components/Aviso'
import Avatar from '../components/Avatar'
import Boton from '../components/Boton'
import Campo from '../components/Campo'
import Cargando from '../components/Cargando'
import EstadoVacio from '../components/EstadoVacio'
import FilaNegocio from '../components/FilaNegocio'
import MenuOpciones from '../components/MenuOpciones'
import Tarjeta from '../components/Tarjeta'
import VentanaConfirmacion from '../components/VentanaConfirmacion'
import VentanaEleccion from '../components/VentanaEleccion'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useAuth } from '../context/useAuth'
import { obtenerMensaje } from '../lib/mensajes'
import { useCarga } from '../lib/useCarga'
import { eliminarNegocio, listarMisNegocios } from '../services/negocios'
import '../styles/paginas/mi-perfil.css'

// Pantalla 5 · /perfil · usuario con sesión
export default function MiPerfil() {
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

    const nombreCompleto = [usuario.nombre, usuario.apellido_paterno, usuario.apellido_materno]
        .filter(Boolean)
        .join(' ')
    const lista = negocios ?? []
    const negocioElegido = lista.find((n) => String(n.id_negocio) === idElegido)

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
    if (lista.length > 0) {
        opcionesMenu.push({ etiqueta: 'Eliminar un negocio', alPulsar: () => setPaso('elegir'), peligro: true })
    }

    const datos = [
        ['Matrícula', usuario.matricula],
        ['Carrera', usuario.licenciatura],
        ['Semestre', usuario.semestre],
        ['Edad', usuario.edad],
    ]

    return (
        <>
            <BarraSuperior variante="perfil" />
            <Pagina>
                <div className="mi-perfil">
                    <Tarjeta className="mi-perfil__datos">
                        <Avatar foto={usuario.foto_perfil || undefined} tamano="grande" />
                        <div className="mi-perfil__identidad">
                            <h1 className="mi-perfil__nombre">{nombreCompleto}</h1>
                            <dl className="mi-perfil__lista">
                                {datos.map(([etiqueta, valor]) => (
                                    <div key={etiqueta} className="mi-perfil__dato">
                                        <dt>{etiqueta}</dt>
                                        <dd>{valor ?? '—'}</dd>
                                    </div>
                                ))}
                            </dl>
                            <div className="mi-perfil__acciones">
                                <Boton variante="suave" onClick={() => navegar('/perfil/editar')}>
                                    Editar información
                                </Boton>
                                <Boton variante="contorno-peligro" onClick={cerrarSesion}>
                                    Cerrar sesión
                                </Boton>
                            </div>
                            <Alerta mensaje={errorSalir} />
                        </div>
                    </Tarjeta>

                    <section className="mi-perfil__negocios" aria-labelledby="titulo-negocios">
                        <div className="mi-perfil__cabecera">
                            <h2 id="titulo-negocios" className="mi-perfil__subtitulo">
                                Mis negocios
                            </h2>
                            <MenuOpciones opciones={opcionesMenu} etiqueta="Opciones de negocios" />
                        </div>

                        <div className="mi-perfil__zona">
                            {cargando && <Cargando />}
                            {error && (
                                <div className="mi-perfil__error">
                                    <Alerta mensaje={error} />
                                    <Boton onClick={recargar}>Reintentar</Boton>
                                </div>
                            )}
                            {!cargando && !error && lista.length === 0 && (
                                <EstadoVacio
                                    mensaje="VAC-04"
                                    accion={{ etiqueta: 'Añadir un negocio', alPulsar: () => navegar('/negocio/nuevo') }}
                                />
                            )}
                            {lista.length > 0 && (
                                <ul className="mi-perfil__filas">
                                    {lista.map((n) => (
                                        <li key={n.id_negocio}>
                                            <FilaNegocio negocio={n} alPulsar={() => navegar(`/mi-negocio/${n.id_negocio}/entrar`)} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                </div>
            </Pagina>

            {paso === 'elegir' && (
                <VentanaEleccion
                    titulo="¿Qué negocio quieres eliminar?"
                    texto="Elige el negocio que se va a eliminar."
                    opciones={lista.map((n) => ({ valor: n.id_negocio, etiqueta: n.nombre }))}
                    alContinuar={(valor) => {
                        setIdElegido(valor)
                        setPaso('confirmar')
                    }}
                    alCancelar={cerrarFlujo}
                />
            )}

            {paso === 'confirmar' && negocioElegido && (
                <VentanaConfirmacion
                    titulo={`Eliminar «${negocioElegido.nombre}»`}
                    texto="Se borrarán el negocio y todas sus publicaciones. Esta acción no se puede deshacer. Escribe la contraseña del negocio para confirmar."
                    textoConfirmar="Eliminar negocio"
                    peligro
                    contenido={
                        <>
                            <Campo
                                etiqueta="Contraseña del negocio"
                                tipo="contrasena"
                                placeholder="••••••••"
                                autoComplete="off"
                                value={contrasena}
                                onChange={(e) => setContrasena(e.target.value)}
                                aria-invalid={errorEliminar ? 'true' : undefined}
                            />
                            <Alerta mensaje={errorEliminar} />
                        </>
                    }
                    alConfirmar={confirmarEliminar}
                    alCancelar={cerrarFlujo}
                />
            )}

            <Aviso mensaje={aviso} alCerrar={() => setAviso('')} />
        </>
    )
}

import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Campo from '../components/Campo'
import Cargando from '../components/Cargando'
import FotoNegocio from '../components/FotoNegocio'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import Tarjeta from '../components/Tarjeta'
import { useAuth } from '../context/useAuth'
import { obtenerMensaje } from '../lib/mensajes'
import { useCarga } from '../lib/useCarga'
import { listarMisNegocios, obtenerNegocio, verificarContrasenaNegocio } from '../services/negocios'
import NoEncontrada from './NoEncontrada'
import '../styles/paginas/ingreso-negocio.css'

// Pantalla 8 · /mi-negocio/:id/entrar · usuario con sesión (dueño del negocio)
export default function IngresoNegocio() {
    const { id } = useParams()
    const navegar = useNavigate()
    const { abrirNegocio } = useAuth()

    const [contrasena, setContrasena] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    // Trae el negocio y comprueba que sea de quien tiene la sesión abierta
    const cargar = useCallback(async () => {
        const [{ datos: negocio, error: e1 }, { datos: mios, error: e2 }] = await Promise.all([
            obtenerNegocio({ idNegocio: id }),
            listarMisNegocios(),
        ])
        if (e1 || e2) return { datos: null, error: e1 || e2 }
        const esMio = (mios ?? []).some((n) => String(n.id_negocio) === String(id))
        return { datos: { negocio, esMio }, error: null }
    }, [id])
    const { datos, error: errorCarga, cargando, recargar } = useCarga(cargar)

    async function alEnviar(evento) {
        evento.preventDefault()
        setError('')
        if (!contrasena) {
            setError(obtenerMensaje('FRM-01', { campo: 'Contraseña' }))
            return
        }
        setEnviando(true)
        const { error: errorVerificar } = await verificarContrasenaNegocio({
            idNegocio: datos.negocio.id_negocio,
            contrasenaNegocio: contrasena,
        })
        setEnviando(false)
        if (errorVerificar) {
            setError(errorVerificar)
            return
        }
        abrirNegocio(datos.negocio)
        navegar(`/mi-negocio/${datos.negocio.id_negocio}`)
    }

    if (cargando) return <Cargando pantalla />

    if (!errorCarga && datos && !datos.esMio) return <NoEncontrada codigo="SIS-04" />

    return (
        <>
            <BarraSuperior variante="perfil" />
            <Pagina>
                <div className="ingreso-negocio">
                    <Tarjeta como="form" onSubmit={alEnviar} noValidate>
                        {errorCarga || !datos ? (
                            <div className="ingreso-negocio__cabecera">
                                <Alerta mensaje={errorCarga} />
                                <div className="ingreso-negocio__acciones">
                                    <Boton onClick={recargar}>Reintentar</Boton>
                                    <Boton variante="contorno" onClick={() => navegar('/perfil')}>
                                        Volver
                                    </Boton>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="ingreso-negocio__cabecera">
                                    <FotoNegocio foto={datos.negocio.foto_negocio} tamano="grande" />
                                    <h1 className="ingreso-negocio__nombre">{datos.negocio.nombre}</h1>
                                    <p className="ingreso-negocio__ayuda">Escribe la contraseña del negocio para entrar.</p>
                                </div>
                                <Campo
                                    etiqueta="Contraseña"
                                    tipo="contrasena"
                                    placeholder="••••••••"
                                    autoComplete="off"
                                    value={contrasena}
                                    onChange={(e) => setContrasena(e.target.value)}
                                    aria-invalid={error ? 'true' : undefined}
                                />
                                <Alerta mensaje={error} />
                                <div className="ingreso-negocio__acciones">
                                    <Boton type="submit" variante="confirmar" disabled={enviando}>
                                        {enviando ? 'Entrando…' : 'Entrar'}
                                    </Boton>
                                    <Boton variante="contorno" onClick={() => navegar('/perfil')}>
                                        Volver
                                    </Boton>
                                </div>
                            </>
                        )}
                    </Tarjeta>
                </div>
            </Pagina>
        </>
    )
}

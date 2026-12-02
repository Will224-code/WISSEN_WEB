import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../../components/formularios/ComponenteCampoFormulario'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteImagenNegocio from '../../components/negocio/ComponenteImagenNegocio'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import { useAuth } from '../../context/useAuth'
import { obtenerMensaje } from '../../lib/mensajes'
import { useCarga } from '../../hooks/useCarga'
import { listarMisNegocios, obtenerNegocio, verificarContrasenaNegocio } from '../../services/negocios'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import '../../styles/paginas/usuario/ingreso-negocio.css'

// /mi-negocio/:id/entrar · usuario con sesión, dueño del negocio
export default function PaginaIngresoNegocio() {
    const { id } = useParams()
    const navegar = useNavigate()
    const { abrirNegocio } = useAuth()

    const [contrasena, setContrasena] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    // Trae el negocio y comprueba que sea de quien tiene la sesión
    const cargar = useCallback(async () => {
        const respuestaNegocio = await obtenerNegocio({ idNegocio: id })
        if (respuestaNegocio.error) {
            return { datos: null, error: respuestaNegocio.error }
        }

        const respuestaMisNegocios = await listarMisNegocios()
        if (respuestaMisNegocios.error) {
            return { datos: null, error: respuestaMisNegocios.error }
        }

        // El negocio es de quien tiene la sesión si está en su lista de negocios
        let esMio = false
        for (const negocioDeLista of respuestaMisNegocios.datos || []) {
            if (String(negocioDeLista.id_negocio) === String(id)) {
                esMio = true
            }
        }

        return { datos: { negocio: respuestaNegocio.datos, esMio }, error: null }
    }, [id])
    const { datos, error: errorCarga, cargando, recargar } = useCarga(cargar)

    async function enviarFormulario(evento) {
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

    if (cargando) return <ComponenteIndicadorCargando pantalla />

    if (!errorCarga && datos && !datos.esMio) return <PaginaNoEncontrada codigo="SIS-04" />

    return (
        <>
            <ComponenteBarraSuperior variante="perfil" />
            <ComponenteEstructuraPagina>
                <div className="ingreso-negocio">
                    <ComponenteTarjetaBase como="form" onSubmit={enviarFormulario} noValidate>
                        {errorCarga || !datos ? (
                            <div className="ingreso-negocio__cabecera">
                                <ComponenteMensajeAlerta mensaje={errorCarga} />
                                <div className="ingreso-negocio__acciones">
                                    <ComponenteBotonGeneral onClick={recargar}>Reintentar</ComponenteBotonGeneral>
                                    <ComponenteBotonGeneral variante="contorno" onClick={() => navegar('/perfil')}>
                                        Volver
                                    </ComponenteBotonGeneral>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="ingreso-negocio__cabecera">
                                    <ComponenteImagenNegocio foto={datos.negocio.foto_negocio} tamano="grande" />
                                    <h1 className="ingreso-negocio__nombre">{datos.negocio.nombre}</h1>
                                    <p className="ingreso-negocio__ayuda">
                                        Escribe la contraseña del negocio para entrar.
                                    </p>
                                </div>
                                <ComponenteCampoFormulario
                                    etiqueta="Contraseña"
                                    tipo="contrasena"
                                    placeholder="••••••••"
                                    autoComplete="off"
                                    value={contrasena}
                                    onChange={(evento) => setContrasena(evento.target.value)}
                                    aria-invalid={error ? 'true' : undefined}
                                />
                                <ComponenteMensajeAlerta mensaje={error} />
                                <div className="ingreso-negocio__acciones">
                                    <ComponenteBotonGeneral type="submit" variante="confirmar" disabled={enviando}>
                                        {enviando ? 'Entrando…' : 'Entrar'}
                                    </ComponenteBotonGeneral>
                                    <ComponenteBotonGeneral variante="contorno" onClick={() => navegar('/perfil')}>
                                        Volver
                                    </ComponenteBotonGeneral>
                                </div>
                            </>
                        )}
                    </ComponenteTarjetaBase>
                </div>
            </ComponenteEstructuraPagina>
        </>
    )
}

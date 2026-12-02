import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../../components/formularios/ComponenteCampoFormulario'
import ComponenteImagenMarca from '../../components/estructura/ComponenteImagenMarca'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { useAuth } from '../../context/useAuth'
import { obtenerMensaje } from '../../lib/mensajes'
import { useErroresFormulario } from '../../hooks/useErroresFormulario'
import '../../styles/paginas/usuario/iniciar-sesion.css'

// Pantalla 1 · /entrar · solo visitante
export default function PaginaIniciarSesion() {
    const navegar = useNavigate()
    const ubicacion = useLocation()
    const { entrar } = useAuth()

    const [matricula, setMatricula] = useState('')
    const [contrasena, setContrasena] = useState('')
    const { mensajeError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()
    const [enviando, setEnviando] = useState(false)

    async function enviarFormulario(evento) {
        evento.preventDefault()
        limpiarErrores()

        // FRM-01: el primer campo vacío
        if (!matricula.trim()) {
            marcarError(obtenerMensaje('FRM-01', { campo: 'Matrícula' }), 'matricula')
            return
        }
        if (!contrasena) {
            marcarError(obtenerMensaje('FRM-01', { campo: 'Contraseña' }), 'contrasena')
            return
        }

        setEnviando(true)
        const { error: errorEntrar } = await entrar({ matricula: matricula.trim(), contrasena })
        setEnviando(false)

        if (errorEntrar) {
            marcarError(errorEntrar, 'contrasena')
            return
        }
        navegar(ubicacion.state?.desde ?? '/', { replace: true })
    }

    return (
        <ComponenteEstructuraPagina portada>
            <div className="libreta">
                <div className="libreta__hoja">
                    <ComponenteImagenMarca tinta />
                    <div className="libreta__notas" aria-hidden="true">
                        <span className="libreta__nota">Postres</span>
                        <span className="libreta__nota libreta__nota--menta">Copias</span>
                        <span className="libreta__nota libreta__nota--rosa">Asesorías</span>
                    </div>
                    <div>
                        <h1 className="libreta__titulo">Bienvenido</h1>
                        <p className="libreta__lema">Los productos de tu comunidad, en un solo lugar.</p>
                    </div>
                </div>

                <div className="libreta__espiral" aria-hidden="true">
                    {Array.from({ length: 9 }, (_, i) => (
                        <span key={i} />
                    ))}
                </div>

                <form className="libreta__formulario" onSubmit={enviarFormulario} noValidate>
                    <h2 className="libreta__subtitulo">Iniciar sesión</h2>
                    <ComponenteCampoFormulario
                        etiqueta="Matrícula"
                        placeholder="Escribe tu matrícula"
                        autoComplete="username"
                        value={matricula}
                        onChange={(evento) => setMatricula(evento.target.value)}
                        aria-invalid={obtenerAriaInvalido('matricula')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Contraseña"
                        tipo="contrasena"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        value={contrasena}
                        onChange={(evento) => setContrasena(evento.target.value)}
                        aria-invalid={obtenerAriaInvalido('contrasena')}
                    />
                    <ComponenteMensajeAlerta mensaje={mensajeError} />

                    <div className="libreta__acciones">
                        <ComponenteBotonGeneral type="submit" disabled={enviando}>
                            {enviando ? 'Entrando…' : 'Iniciar sesión'}
                        </ComponenteBotonGeneral>
                        <ComponenteBotonGeneral variante="secundario" onClick={() => navegar('/')}>
                            Invitado
                        </ComponenteBotonGeneral>
                    </div>

                    <div className="libreta__separador">
                        <p className="libreta__ayuda">¿No tienes cuenta? Regístrate como nuevo usuario.</p>
                        <ComponenteBotonGeneral
                            variante="contorno"
                            ancho
                            onClick={() => navegar('/registro', { state: { desde: '/entrar' } })}
                        >
                            Crear cuenta
                        </ComponenteBotonGeneral>
                    </div>
                </form>
            </div>
        </ComponenteEstructuraPagina>
    )
}

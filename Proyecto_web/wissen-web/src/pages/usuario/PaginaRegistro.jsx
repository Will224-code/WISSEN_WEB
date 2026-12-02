import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../../components/formularios/ComponenteCampoFormulario'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import { useAuth } from '../../context/useAuth'
import { LICENCIATURAS } from '../../lib/formularios/licenciaturas'
import { obtenerMensaje } from '../../lib/mensajes'
import { useErroresFormulario } from '../../hooks/useErroresFormulario'
import { buscarErrorCamposPerfil } from '../../lib/formularios/validacionCampos'
import '../../styles/paginas/usuario/registro.css'

// Campos en el orden en que se revisa cuál falta (FRM-01)
const CAMPOS = [
    { id: 'nombre', nombre: 'Nombre(s)' },
    { id: 'apellidoPaterno', nombre: 'Apellido paterno' },
    { id: 'apellidoMaterno', nombre: 'Apellido materno' },
    { id: 'matricula', nombre: 'Matrícula' },
    { id: 'edad', nombre: 'Edad' },
    { id: 'carrera', nombre: 'Carrera' },
    { id: 'semestre', nombre: 'Semestre' },
    { id: 'contrasena', nombre: 'Contraseña' },
]

// Cada campo empieza vacío
const VACIO = {}
for (const campo of CAMPOS) {
    VACIO[campo.id] = ''
}

// /registro · solo visitante
export default function PaginaRegistro() {
    const navegar = useNavigate()
    const ubicacion = useLocation()
    const { registrar } = useAuth()

    const [datosFormulario, setDatosFormulario] = useState(VACIO)
    const { mensajeError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()
    const [enviando, setEnviando] = useState(false)

    const cambiarCampo = (id) => (evento) => setDatosFormulario((previo) => ({ ...previo, [id]: evento.target.value }))
    // La matrícula solo lleva números: se quita cualquier otro carácter al escribir o pegar
    const cambiarMatricula = (evento) =>
        setDatosFormulario((previo) => ({ ...previo, matricula: evento.target.value.replace(/\D/g, '') }))

    async function enviarFormulario(evento) {
        evento.preventDefault()
        limpiarErrores()

        const errorCampos = buscarErrorCamposPerfil(CAMPOS, datosFormulario)
        if (errorCampos) {
            marcarError(errorCampos.textoError, errorCampos.idCampo)
            return
        }

        setEnviando(true)
        // El servicio pide [licenciatura], en pantalla se llama [Carrera]
        const { error: errorRegistro } = await registrar({
            nombre: datosFormulario.nombre.trim(),
            apellidoPaterno: datosFormulario.apellidoPaterno.trim(),
            apellidoMaterno: datosFormulario.apellidoMaterno.trim(),
            matricula: datosFormulario.matricula.trim(),
            edad: Number(datosFormulario.edad),
            licenciatura: datosFormulario.carrera,
            semestre: Number(datosFormulario.semestre),
            contrasena: datosFormulario.contrasena,
        })
        setEnviando(false)

        if (errorRegistro) {
            // ACC-02 (matrícula repetida) marca la matrícula, los demás errores no señalan un campo
            marcarError(errorRegistro, errorRegistro === obtenerMensaje('ACC-02') ? 'matricula' : '')
            return
        }
        navegar('/', { replace: true })
    }

    return (
        <ComponenteEstructuraPagina>
            <ComponenteTarjetaBase como="form" className="registro" onSubmit={enviarFormulario} noValidate>
                <h1 className="registro__titulo">Crea una cuenta</h1>

                <ComponenteCampoFormulario
                    etiqueta="Nombre(s)"
                    placeholder="Tu nombre o nombres"
                    autoComplete="given-name"
                    value={datosFormulario.nombre}
                    onChange={cambiarCampo('nombre')}
                    aria-invalid={obtenerAriaInvalido('nombre')}
                />
                <div className="fila-campos">
                    <ComponenteCampoFormulario
                        etiqueta="Apellido paterno"
                        placeholder="Apellido paterno"
                        value={datosFormulario.apellidoPaterno}
                        onChange={cambiarCampo('apellidoPaterno')}
                        aria-invalid={obtenerAriaInvalido('apellidoPaterno')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Apellido materno"
                        placeholder="Apellido materno"
                        value={datosFormulario.apellidoMaterno}
                        onChange={cambiarCampo('apellidoMaterno')}
                        aria-invalid={obtenerAriaInvalido('apellidoMaterno')}
                    />
                </div>
                <div className="fila-campos">
                    <ComponenteCampoFormulario
                        className="registro__ancho"
                        etiqueta="Matrícula"
                        placeholder="00000000"
                        autoComplete="username"
                        inputMode="numeric"
                        value={datosFormulario.matricula}
                        onChange={cambiarMatricula}
                        aria-invalid={obtenerAriaInvalido('matricula')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Edad"
                        tipo="numero"
                        placeholder="18"
                        min="1"
                        step="1"
                        value={datosFormulario.edad}
                        onChange={cambiarCampo('edad')}
                        aria-invalid={obtenerAriaInvalido('edad')}
                    />
                </div>
                <div className="fila-campos">
                    <ComponenteCampoFormulario
                        className="registro__ancho"
                        etiqueta="Carrera"
                        tipo="lista"
                        marcador="Elige una carrera"
                        opciones={LICENCIATURAS}
                        value={datosFormulario.carrera}
                        onChange={cambiarCampo('carrera')}
                        aria-invalid={obtenerAriaInvalido('carrera')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Semestre"
                        tipo="numero"
                        placeholder="1"
                        min="1"
                        step="1"
                        value={datosFormulario.semestre}
                        onChange={cambiarCampo('semestre')}
                        aria-invalid={obtenerAriaInvalido('semestre')}
                    />
                </div>
                <ComponenteCampoFormulario
                    etiqueta="Contraseña"
                    tipo="contrasena"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    value={datosFormulario.contrasena}
                    onChange={cambiarCampo('contrasena')}
                    aria-invalid={obtenerAriaInvalido('contrasena')}
                />
                <ComponenteMensajeAlerta mensaje={mensajeError} />

                <div className="registro__acciones">
                    <ComponenteBotonGeneral type="submit" disabled={enviando}>
                        {enviando ? 'Creando…' : 'Crear cuenta'}
                    </ComponenteBotonGeneral>
                    <ComponenteBotonGeneral
                        variante="contorno-peligro"
                        onClick={() => navegar(ubicacion.state?.desde ?? '/entrar')}
                    >
                        Cancelar
                    </ComponenteBotonGeneral>
                </div>
            </ComponenteTarjetaBase>
        </ComponenteEstructuraPagina>
    )
}

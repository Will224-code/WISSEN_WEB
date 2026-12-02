import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../components/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../components/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../components/ComponenteCampoFormulario'
import ComponenteEstructuraPagina from '../components/estructura/ComponenteEstructuraPagina'
import ComponenteTarjetaBase from '../components/ComponenteTarjetaBase'
import { useAuth } from '../context/useAuth'
import { LICENCIATURAS } from '../lib/licenciaturas'
import { obtenerMensaje } from '../lib/mensajes'
import { useErroresFormulario } from '../lib/useErroresFormulario'
import '../styles/paginas/registro.css'

// Orden de los campos = orden en que se revisa cuál falta (FRM-01)
const CAMPOS =  [
    { id: 'nombre', nombre: 'Nombre(s)' },
    { id: 'apellidoPaterno', nombre: 'Apellido paterno' },
    { id: 'apellidoMaterno', nombre: 'Apellido materno' },
    { id: 'matricula', nombre: 'Matrícula' },
    { id: 'edad', nombre: 'Edad' },
    { id: 'carrera', nombre: 'Carrera' },
    { id: 'semestre', nombre: 'Semestre' },
    { id: 'contrasena', nombre: 'Contraseña' },
]

const VACIO = Object.fromEntries(CAMPOS.map((c) => [c.id, '']))

// Pantalla 3 · /registro · solo visitante
export default function PaginaRegistro() {
    const navegar = useNavigate()
    const ubicacion = useLocation()
    const { registrar } = useAuth()

    const [datos, setDatos] = useState(VACIO)
    const { mensajeError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()
    const [enviando, setEnviando] = useState(false)

    const cambiar = (id) => (evento) => setDatos((previo) => ({ ...previo, [id]: evento.target.value }))
    // La matrícula solo lleva números: se quita cualquier otro carácter al escribir o pegar
    const cambiarMatricula = (evento) =>
        setDatos((previo) => ({ ...previo, matricula: evento.target.value.replace(/\D/g, '') }))

    async function alEnviar(evento) {
        evento.preventDefault()
        limpiarErrores()

        // FRM-01: el primer campo que falte
        const faltante = CAMPOS.find((c) => !String(datos[c.id]).trim())
        if (faltante) {
            marcarError(obtenerMensaje('FRM-01', { campo: faltante.nombre }), faltante.id)
            return
        }

        // FRM-02: edad y semestre deben ser números enteros (no 18.5 ni -3)
        const noEntero = CAMPOS.find(
            (c) => (c.id === 'edad' || c.id === 'semestre') && !/^\d+$/.test(String(datos[c.id]).trim()),
        )
        if (noEntero) {
            marcarError(obtenerMensaje('FRM-02', { campo: noEntero.nombre }), noEntero.id)
            return
        }

        setEnviando(true)
        // El servicio pide «licenciatura»; en pantalla se llama «Carrera»
        const { error: errorRegistro } = await registrar({
            nombre: datos.nombre.trim(),
            apellidoPaterno: datos.apellidoPaterno.trim(),
            apellidoMaterno: datos.apellidoMaterno.trim(),
            matricula: datos.matricula.trim(),
            edad: Number(datos.edad),
            licenciatura: datos.carrera,
            semestre: Number(datos.semestre),
            contrasena: datos.contrasena,
        })
        setEnviando(false)

        if (errorRegistro) {
            // ACC-02 (matrícula repetida) marca la matrícula; el resto no señala un campo
            marcarError(errorRegistro, errorRegistro === obtenerMensaje('ACC-02') ? 'matricula' : '')
            return
        }
        navegar('/', { replace: true })
    }

    return (
        <ComponenteEstructuraPagina>
            <ComponenteTarjetaBase como="form" className="registro" onSubmit={alEnviar} noValidate>
                <h1 className="registro__titulo">Crea una cuenta</h1>

                <ComponenteCampoFormulario
                    etiqueta="Nombre(s)"
                    placeholder="Tu nombre o nombres"
                    autoComplete="given-name"
                    value={datos.nombre}
                    onChange={cambiar('nombre')}
                    aria-invalid={obtenerAriaInvalido('nombre')}
                />
                <div className="fila-campos">
                    <ComponenteCampoFormulario
                        etiqueta="Apellido paterno"
                        placeholder="Apellido paterno"
                        value={datos.apellidoPaterno}
                        onChange={cambiar('apellidoPaterno')}
                        aria-invalid={obtenerAriaInvalido('apellidoPaterno')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Apellido materno"
                        placeholder="Apellido materno"
                        value={datos.apellidoMaterno}
                        onChange={cambiar('apellidoMaterno')}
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
                        value={datos.matricula}
                        onChange={cambiarMatricula}
                        aria-invalid={obtenerAriaInvalido('matricula')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Edad"
                        tipo="numero"
                        placeholder="18"
                        min="1"
                        step="1"
                        value={datos.edad}
                        onChange={cambiar('edad')}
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
                        value={datos.carrera}
                        onChange={cambiar('carrera')}
                        aria-invalid={obtenerAriaInvalido('carrera')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Semestre"
                        tipo="numero"
                        placeholder="1"
                        min="1"
                        step="1"
                        value={datos.semestre}
                        onChange={cambiar('semestre')}
                        aria-invalid={obtenerAriaInvalido('semestre')}
                    />
                </div>
                <ComponenteCampoFormulario
                    etiqueta="Contraseña"
                    tipo="contrasena"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    value={datos.contrasena}
                    onChange={cambiar('contrasena')}
                    aria-invalid={obtenerAriaInvalido('contrasena')}
                />
                <ComponenteMensajeAlerta mensaje={mensajeError} />

                <div className="registro__acciones">
                    <ComponenteBotonGeneral type="submit" disabled={enviando}>
                        {enviando ? 'Creando…' : 'Crear cuenta'}
                    </ComponenteBotonGeneral>
                    <ComponenteBotonGeneral variante="contorno-peligro" onClick={() => navegar(ubicacion.state?.desde ?? '/entrar')}>
                        Cancelar
                    </ComponenteBotonGeneral>
                </div>
            </ComponenteTarjetaBase>
        </ComponenteEstructuraPagina>
    )
}

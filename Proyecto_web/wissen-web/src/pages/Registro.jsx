import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Campo from '../components/Campo'
import Pagina from '../components/estructura/Pagina'
import Tarjeta from '../components/Tarjeta'
import { useAuth } from '../context/useAuth'
import { LICENCIATURAS } from '../lib/licenciaturas'
import { obtenerMensaje } from '../lib/mensajes'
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
export default function Registro() {
    const navegar = useNavigate()
    const ubicacion = useLocation()
    const { registrar } = useAuth()

    const [datos, setDatos] = useState(VACIO)
    const [error, setError] = useState('')
    const [campoConError, setCampoConError] = useState('')
    const [enviando, setEnviando] = useState(false)

    const cambiar = (id) => (evento) => setDatos((previo) => ({ ...previo, [id]: evento.target.value }))
    // La matrícula solo lleva números: se quita cualquier otro carácter al escribir o pegar
    const cambiarMatricula = (evento) =>
        setDatos((previo) => ({ ...previo, matricula: evento.target.value.replace(/\D/g, '') }))
    const invalido = (id) => (campoConError === id ? 'true' : undefined)

    async function alEnviar(evento) {
        evento.preventDefault()
        setError('')
        setCampoConError('')

        // FRM-01: el primer campo que falte
        const faltante = CAMPOS.find((c) => !String(datos[c.id]).trim())
        if (faltante) {
            setError(obtenerMensaje('FRM-01', { campo: faltante.nombre }))
            setCampoConError(faltante.id)
            return
        }

        // FRM-02: edad y semestre deben ser números enteros (no 18.5 ni -3)
        const noEntero = CAMPOS.find(
            (c) => (c.id === 'edad' || c.id === 'semestre') && !/^\d+$/.test(String(datos[c.id]).trim()),
        )
        if (noEntero) {
            setError(obtenerMensaje('FRM-02', { campo: noEntero.nombre }))
            setCampoConError(noEntero.id)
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
            setError(errorRegistro)
            // ACC-02 (matrícula repetida) marca la matrícula; el resto no señala un campo
            if (errorRegistro === obtenerMensaje('ACC-02')) setCampoConError('matricula')
            return
        }
        navegar('/', { replace: true })
    }

    return (
        <Pagina>
            <Tarjeta como="form" className="registro" onSubmit={alEnviar} noValidate>
                <h1 className="registro__titulo">Crea una cuenta</h1>

                <Campo
                    etiqueta="Nombre(s)"
                    placeholder="Tu nombre o nombres"
                    autoComplete="given-name"
                    value={datos.nombre}
                    onChange={cambiar('nombre')}
                    aria-invalid={invalido('nombre')}
                />
                <div className="fila-campos">
                    <Campo
                        etiqueta="Apellido paterno"
                        placeholder="Apellido paterno"
                        value={datos.apellidoPaterno}
                        onChange={cambiar('apellidoPaterno')}
                        aria-invalid={invalido('apellidoPaterno')}
                    />
                    <Campo
                        etiqueta="Apellido materno"
                        placeholder="Apellido materno"
                        value={datos.apellidoMaterno}
                        onChange={cambiar('apellidoMaterno')}
                        aria-invalid={invalido('apellidoMaterno')}
                    />
                </div>
                <div className="fila-campos">
                    <Campo
                        className="registro__ancho"
                        etiqueta="Matrícula"
                        placeholder="00000000"
                        autoComplete="username"
                        inputMode="numeric"
                        value={datos.matricula}
                        onChange={cambiarMatricula}
                        aria-invalid={invalido('matricula')}
                    />
                    <Campo
                        etiqueta="Edad"
                        tipo="numero"
                        placeholder="18"
                        min="1"
                        step="1"
                        value={datos.edad}
                        onChange={cambiar('edad')}
                        aria-invalid={invalido('edad')}
                    />
                </div>
                <div className="fila-campos">
                    <Campo
                        className="registro__ancho"
                        etiqueta="Carrera"
                        tipo="lista"
                        marcador="Elige una carrera"
                        opciones={LICENCIATURAS}
                        value={datos.carrera}
                        onChange={cambiar('carrera')}
                        aria-invalid={invalido('carrera')}
                    />
                    <Campo
                        etiqueta="Semestre"
                        tipo="numero"
                        placeholder="1"
                        min="1"
                        step="1"
                        value={datos.semestre}
                        onChange={cambiar('semestre')}
                        aria-invalid={invalido('semestre')}
                    />
                </div>
                <Campo
                    etiqueta="Contraseña"
                    tipo="contrasena"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    value={datos.contrasena}
                    onChange={cambiar('contrasena')}
                    aria-invalid={invalido('contrasena')}
                />
                <Alerta mensaje={error} />

                <div className="registro__acciones">
                    <Boton type="submit" disabled={enviando}>
                        {enviando ? 'Creando…' : 'Crear cuenta'}
                    </Boton>
                    <Boton variante="contorno-peligro" onClick={() => navegar(ubicacion.state?.desde ?? '/entrar')}>
                        Cancelar
                    </Boton>
                </div>
            </Tarjeta>
        </Pagina>
    )
}

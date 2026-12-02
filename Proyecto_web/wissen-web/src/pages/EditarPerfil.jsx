import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Campo from '../components/Campo'
import FotoEditable from '../components/FotoEditable'
import Tarjeta from '../components/Tarjeta'
import Pagina from '../components/estructura/Pagina'
import { useAuth } from '../context/useAuth'
import { buscarLicenciatura, LICENCIATURAS } from '../lib/licenciaturas'
import { obtenerMensaje } from '../lib/mensajes'
import { useFoto } from '../lib/useFoto'
import { modificarUsuario } from '../services/usuarios'
import { useErroresFormulario } from '../lib/useErroresFormulario'
import '../styles/paginas/editar-perfil.css'

// Campos que se revisan, en el orden del formulario (FRM-01 avisa del primero que falte)
const CAMPOS = [
    { id: 'nombre', nombre: 'Nombre(s)' },
    { id: 'apellidoPaterno', nombre: 'Apellido paterno' },
    { id: 'apellidoMaterno', nombre: 'Apellido materno' },
    { id: 'edad', nombre: 'Edad' },
    { id: 'carrera', nombre: 'Carrera' },
    { id: 'semestre', nombre: 'Semestre' },
]

// Pantalla 24 · /perfil/editar · usuario con sesión
export default function EditarPerfil() {
    const navegar = useNavigate()
    const { usuario, refrescar } = useAuth()
    const foto = useFoto(usuario.foto_perfil)

    const [datos, setDatos] = useState({
        nombre: usuario.nombre ?? '',
        apellidoPaterno: usuario.apellido_paterno ?? '',
        apellidoMaterno: usuario.apellido_materno ?? '',
        edad: String(usuario.edad ?? ''),
        carrera: buscarLicenciatura(usuario.licenciatura),
        semestre: String(usuario.semestre ?? ''),
    })
    const { mensajeError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()
    const [enviando, setEnviando] = useState(false)

    const cambiar = (id) => (evento) => setDatos((previo) => ({ ...previo, [id]: evento.target.value }))

    function elegirFoto(archivo) {
        marcarError(foto.elegir(archivo), '')
    }

    async function alEnviar(evento) {
        evento.preventDefault()
        limpiarErrores()

        // FRM-01: el primer campo que falte
        const faltante = CAMPOS.find((c) => !String(datos[c.id]).trim())
        if (faltante) {
            marcarError(obtenerMensaje('FRM-01', { campo: faltante.nombre }), faltante.id)
            return
        }

        // FRM-02: edad y semestre deben ser números enteros
        const noEntero = CAMPOS.find(
            (c) => (c.id === 'edad' || c.id === 'semestre') && !/^\d+$/.test(String(datos[c.id]).trim()),
        )
        if (noEntero) {
            marcarError(obtenerMensaje('FRM-02', { campo: noEntero.nombre }), noEntero.id)
            return
        }

        setEnviando(true)
        // Primero la foto (si cambió); si falla, no se guarda nada
        const { url, error: errorFoto } = await foto.guardar('perfil')
        if (errorFoto) {
            setEnviando(false)
            marcarError(errorFoto)
            return
        }

        // El servicio pide «licenciatura»; en pantalla se llama «Carrera» y se guarda en minúsculas
        const { error: errorGuardar } = await modificarUsuario({
            idUsuario: usuario.id_usuario,
            nombre: datos.nombre.trim(),
            apellidoPaterno: datos.apellidoPaterno.trim(),
            apellidoMaterno: datos.apellidoMaterno.trim(),
            edad: Number(datos.edad),
            licenciatura: datos.carrera.toLowerCase(),
            semestre: Number(datos.semestre),
            fotoPerfil: url,
        })

        if (errorGuardar) {
            setEnviando(false)
            marcarError(errorGuardar)
            return
        }

        await foto.limpiarAnterior()
        await refrescar()
        navegar('/perfil')
    }

    return (
        <Pagina>
            <Tarjeta como="form" className="editar-perfil" onSubmit={alEnviar} noValidate>
                <div className="editar-perfil__cabecera">
                    <FotoEditable
                        para="usuario"
                        foto={foto.mostrada}
                        alElegir={elegirFoto}
                        alQuitar={foto.quitar}
                        deshabilitado={enviando}
                    />
                    <h1 className="editar-perfil__titulo">Editar información</h1>
                </div>

                <Campo
                    etiqueta="Nombre(s)"
                    value={datos.nombre}
                    onChange={cambiar('nombre')}
                    aria-invalid={obtenerAriaInvalido('nombre')}
                />
                <div className="fila-campos">
                    <Campo
                        etiqueta="Apellido paterno"
                        value={datos.apellidoPaterno}
                        onChange={cambiar('apellidoPaterno')}
                        aria-invalid={obtenerAriaInvalido('apellidoPaterno')}
                    />
                    <Campo
                        etiqueta="Apellido materno"
                        value={datos.apellidoMaterno}
                        onChange={cambiar('apellidoMaterno')}
                        aria-invalid={obtenerAriaInvalido('apellidoMaterno')}
                    />
                </div>
                <div className="fila-campos">
                    <Campo
                        className="editar-perfil__ancho"
                        etiqueta="Matrícula"
                        value={usuario.matricula ?? ''}
                        disabled
                        readOnly
                    />
                    <Campo
                        etiqueta="Edad"
                        tipo="numero"
                        min="1"
                        step="1"
                        value={datos.edad}
                        onChange={cambiar('edad')}
                        aria-invalid={obtenerAriaInvalido('edad')}
                    />
                </div>
                <div className="fila-campos">
                    <Campo
                        className="editar-perfil__ancho"
                        etiqueta="Carrera"
                        tipo="lista"
                        marcador="Elige una carrera"
                        opciones={LICENCIATURAS}
                        value={datos.carrera}
                        onChange={cambiar('carrera')}
                        aria-invalid={obtenerAriaInvalido('carrera')}
                    />
                    <Campo
                        etiqueta="Semestre"
                        tipo="numero"
                        min="1"
                        step="1"
                        value={datos.semestre}
                        onChange={cambiar('semestre')}
                        aria-invalid={obtenerAriaInvalido('semestre')}
                    />
                </div>
                <Alerta mensaje={mensajeError} />

                <div className="editar-perfil__acciones">
                    <Boton type="submit" variante="confirmar" disabled={enviando}>
                        {enviando ? 'Guardando…' : 'Aceptar'}
                    </Boton>
                    <Boton variante="contorno-peligro" onClick={() => navegar('/perfil')} disabled={enviando}>
                        Cancelar
                    </Boton>
                </div>
            </Tarjeta>
        </Pagina>
    )
}

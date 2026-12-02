import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../components/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../components/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../components/ComponenteCampoFormulario'
import ComponenteImagenEditable from '../components/ComponenteImagenEditable'
import ComponenteTarjetaBase from '../components/ComponenteTarjetaBase'
import ComponenteEstructuraPagina from '../components/estructura/ComponenteEstructuraPagina'
import { useAuth } from '../context/useAuth'
import { buscarLicenciatura, LICENCIATURAS } from '../lib/licenciaturas'
import { useFoto } from '../lib/useFoto'
import { modificarUsuario } from '../services/usuarios'
import { useErroresFormulario } from '../lib/useErroresFormulario'
import { buscarErrorCamposPerfil } from '../lib/validacionCampos'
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
export default function PaginaEditarPerfil() {
    const navegar = useNavigate()
    const { usuario, refrescar } = useAuth()
    const foto = useFoto(usuario.foto_perfil)

    const [datosFormulario, setDatosFormulario] = useState({
        nombre: usuario.nombre ?? '',
        apellidoPaterno: usuario.apellido_paterno ?? '',
        apellidoMaterno: usuario.apellido_materno ?? '',
        edad: String(usuario.edad ?? ''),
        carrera: buscarLicenciatura(usuario.licenciatura),
        semestre: String(usuario.semestre ?? ''),
    })
    const { mensajeError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()
    const [enviando, setEnviando] = useState(false)

    const cambiarCampo = (id) => (evento) => setDatosFormulario((previo) => ({ ...previo, [id]: evento.target.value }))

    function elegirFoto(archivo) {
        marcarError(foto.elegir(archivo), '')
    }

    async function enviarFormulario(evento) {
        evento.preventDefault()
        limpiarErrores()

        const errorCampos = buscarErrorCamposPerfil(CAMPOS, datosFormulario)
        if (errorCampos) {
            marcarError(errorCampos.textoError, errorCampos.idCampo)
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
            nombre: datosFormulario.nombre.trim(),
            apellidoPaterno: datosFormulario.apellidoPaterno.trim(),
            apellidoMaterno: datosFormulario.apellidoMaterno.trim(),
            edad: Number(datosFormulario.edad),
            licenciatura: datosFormulario.carrera.toLowerCase(),
            semestre: Number(datosFormulario.semestre),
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
        <ComponenteEstructuraPagina>
            <ComponenteTarjetaBase como="form" className="editar-perfil" onSubmit={enviarFormulario} noValidate>
                <div className="editar-perfil__cabecera">
                    <ComponenteImagenEditable
                        para="usuario"
                        foto={foto.mostrada}
                        alElegir={elegirFoto}
                        alQuitar={foto.quitar}
                        deshabilitado={enviando}
                    />
                    <h1 className="editar-perfil__titulo">Editar información</h1>
                </div>

                <ComponenteCampoFormulario
                    etiqueta="Nombre(s)"
                    value={datosFormulario.nombre}
                    onChange={cambiarCampo('nombre')}
                    aria-invalid={obtenerAriaInvalido('nombre')}
                />
                <div className="fila-campos">
                    <ComponenteCampoFormulario
                        etiqueta="Apellido paterno"
                        value={datosFormulario.apellidoPaterno}
                        onChange={cambiarCampo('apellidoPaterno')}
                        aria-invalid={obtenerAriaInvalido('apellidoPaterno')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Apellido materno"
                        value={datosFormulario.apellidoMaterno}
                        onChange={cambiarCampo('apellidoMaterno')}
                        aria-invalid={obtenerAriaInvalido('apellidoMaterno')}
                    />
                </div>
                <div className="fila-campos">
                    <ComponenteCampoFormulario
                        className="editar-perfil__ancho"
                        etiqueta="Matrícula"
                        value={usuario.matricula ?? ''}
                        disabled
                        readOnly
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Edad"
                        tipo="numero"
                        min="1"
                        step="1"
                        value={datosFormulario.edad}
                        onChange={cambiarCampo('edad')}
                        aria-invalid={obtenerAriaInvalido('edad')}
                    />
                </div>
                <div className="fila-campos">
                    <ComponenteCampoFormulario
                        className="editar-perfil__ancho"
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
                        min="1"
                        step="1"
                        value={datosFormulario.semestre}
                        onChange={cambiarCampo('semestre')}
                        aria-invalid={obtenerAriaInvalido('semestre')}
                    />
                </div>
                <ComponenteMensajeAlerta mensaje={mensajeError} />

                <div className="editar-perfil__acciones">
                    <ComponenteBotonGeneral type="submit" variante="confirmar" disabled={enviando}>
                        {enviando ? 'Guardando…' : 'Aceptar'}
                    </ComponenteBotonGeneral>
                    <ComponenteBotonGeneral variante="contorno-peligro" onClick={() => navegar('/perfil')} disabled={enviando}>
                        Cancelar
                    </ComponenteBotonGeneral>
                </div>
            </ComponenteTarjetaBase>
        </ComponenteEstructuraPagina>
    )
}

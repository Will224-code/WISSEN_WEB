import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteBotonGeneral from '../ComponenteBotonGeneral'
import ComponenteImagenAvatar from '../ComponenteImagenAvatar'
import ComponenteMensajeAlerta from '../ComponenteMensajeAlerta'
import ComponenteTarjetaBase from '../ComponenteTarjetaBase'
import { useAuth } from '../../context/useAuth'
import { obtenerNombreCompleto } from '../../lib/nombres'
import '../../styles/paginas/usuario/mi-perfil.css'

// Tarjeta con la foto y los datos del usuario, y los botones «Editar información» y «Cerrar sesión».
// usuario: fila de la tabla usuario de quien tiene la sesion
export default function ComponenteSeccionDatosPerfil({ usuario }) {
    const navegar = useNavigate()
    const { salir } = useAuth()
    const [errorCerrarSesion, setErrorCerrarSesion] = useState('')

    const listaDatosPerfil = [
        ['Matrícula', usuario.matricula],
        ['Carrera', usuario.licenciatura],
        ['Semestre', usuario.semestre],
        ['Edad', usuario.edad],
    ]

    async function cerrarSesion() {
        setErrorCerrarSesion('')
        const { error: errorSalir } = await salir()
        if (errorSalir) return setErrorCerrarSesion(errorSalir)
        navegar('/entrar')
    }

    return (
        <ComponenteTarjetaBase className="mi-perfil__datos">
            <ComponenteImagenAvatar foto={usuario.foto_perfil || undefined} tamano="grande" />
            <div className="mi-perfil__identidad">
                <h1 className="mi-perfil__nombre">{obtenerNombreCompleto(usuario)}</h1>
                <dl className="mi-perfil__lista">
                    {listaDatosPerfil.map(([etiqueta, valor]) => (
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
                <ComponenteMensajeAlerta mensaje={errorCerrarSesion} />
            </div>
        </ComponenteTarjetaBase>
    )
}

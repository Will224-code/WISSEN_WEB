import { useEffect, useState } from 'react'
import ComponenteCampoBuscador from '../formularios/ComponenteCampoBuscador'
import ComponenteEncabezadoSeccion from '../estructura/ComponenteEncabezadoSeccion'
import ComponenteMensajeVacio from '../comunes/ComponenteMensajeVacio'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import ComponenteFilaLista from './ComponenteFilaLista'
import ComponenteMensajeSugerencia from './ComponenteMensajeSugerencia'
import ComponenteVentanaBaja from './ComponenteVentanaBaja'
import { rolAdministrador } from '../../lib/constantes'
import { obtenerNombreCompleto } from '../../lib/nombres'
import { useCarga } from '../../hooks/useCarga'
import { darBajaUsuario, listarUsuarios } from '../../services/usuarios'
import ComponenteZonaEstadoCarga from './ComponenteZonaEstadoCarga'

// Pantalla 31 · sección «Usuarios» · listarUsuarios + darBajaUsuario.
// Solo cuentas que no son administrador (los administradores tienen su propia pestaña).
// La búsqueda se hace aquí, en el cliente.
export default function ComponenteSeccionUsuarios({ alAvisar, alContar }) {
    const [texto, setTexto] = useState('')
    const [aEliminar, setAEliminar] = useState(null)

    const { datos, error, cargando, recargar } = useCarga(listarUsuarios)
    const usuarios = (datos ?? []).filter((usuario) => usuario.rol !== rolAdministrador)

    useEffect(() => {
        if (datos) alContar(datos.filter((usuario) => usuario.rol !== rolAdministrador).length)
    }, [datos, alContar])

    const consulta = texto.trim().toLowerCase()
    const visibles = usuarios.filter(
        (usuario) =>
            obtenerNombreCompleto(usuario).toLowerCase().includes(consulta) ||
            (usuario.matricula ?? '').toLowerCase().includes(consulta),
    )

    function alTerminarBaja() {
        setAEliminar(null)
        alAvisar('AVI-02')
        recargar()
    }

    return (
        <>
            <ComponenteEncabezadoSeccion
                titulo="Usuarios"
                apoyo="Cuentas de usuario registradas. Los administradores están en su propia pestaña."
                accion={
                    <ComponenteCampoBuscador
                        valor={texto}
                        alBuscar={setTexto}
                        marcador="Buscar por nombre o matrícula"
                    />
                }
            />
            <ComponenteMensajeSugerencia mensaje="SUG-03" />

            <ComponenteZonaEstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                {visibles.length === 0 ? (
                    <ComponenteMensajeVacio mensaje="VAC-13" />
                ) : (
                    <ComponenteTarjetaBase className="panel-admin__tarjeta">
                        <ul className="panel-admin__lista">
                            {visibles.map((usuario) => (
                                <ComponenteFilaLista
                                    key={usuario.id_usuario}
                                    forma="avatar"
                                    foto={usuario.foto_perfil}
                                    titulo={obtenerNombreCompleto(usuario)}
                                    secundario={`Matrícula ${usuario.matricula}`}
                                    opciones={[
                                        {
                                            etiqueta: 'Eliminar usuario',
                                            icono: 'basura',
                                            peligro: true,
                                            alPulsar: () => setAEliminar(usuario),
                                        },
                                    ]}
                                />
                            ))}
                        </ul>
                    </ComponenteTarjetaBase>
                )}
            </ComponenteZonaEstadoCarga>

            {aEliminar && (
                <ComponenteVentanaBaja
                    tipo="usuario"
                    nombre={obtenerNombreCompleto(aEliminar)}
                    ejecutar={() => darBajaUsuario({ idUsuario: aEliminar.id_usuario })}
                    alTerminar={alTerminarBaja}
                    alCancelar={() => setAEliminar(null)}
                />
            )}
        </>
    )
}

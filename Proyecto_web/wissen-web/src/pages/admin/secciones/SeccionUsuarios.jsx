import { useEffect, useState } from 'react'
import Buscador from '../../../components/Buscador'
import EncabezadoSeccion from '../../../components/estructura/EncabezadoSeccion'
import EstadoVacio from '../../../components/EstadoVacio'
import Tarjeta from '../../../components/Tarjeta'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import VentanaBaja from '../../../components/admin/VentanaBaja'
import { useCarga } from '../../../lib/useCarga'
import { darBajaUsuario, listarUsuarios } from '../../../services/usuarios'
import EstadoCarga from '../apoyo/EstadoCarga'
import { nombreCompleto } from '../apoyo/datosAdmin'

// Pantalla 31 · sección «Usuarios» · listarUsuarios + darBajaUsuario.
// Solo cuentas que no son administrador (los administradores tienen su propia pestaña).
// La búsqueda se hace aquí, en el cliente.
export default function SeccionUsuarios({ alAvisar, alContar }) {
    const [texto, setTexto] = useState('')
    const [aEliminar, setAEliminar] = useState(null)

    const { datos, error, cargando, recargar } = useCarga(listarUsuarios)
    const usuarios = (datos ?? []).filter((u) => u.rol !== 'administrador')

    useEffect(() => {
        if (datos) alContar(datos.filter((u) => u.rol !== 'administrador').length)
    }, [datos, alContar])

    const consulta = texto.trim().toLowerCase()
    const visibles = usuarios.filter(
        (u) => nombreCompleto(u).toLowerCase().includes(consulta) || (u.matricula ?? '').toLowerCase().includes(consulta),
    )

    function alTerminarBaja() {
        setAEliminar(null)
        alAvisar('AVI-02')
        recargar()
    }

    return (
        <>
            <EncabezadoSeccion
                titulo="Usuarios"
                apoyo="Cuentas de usuario registradas. Los administradores están en su propia pestaña."
                accion={<Buscador valor={texto} alBuscar={setTexto} marcador="Buscar por nombre o matrícula" />}
            />
            <Sugerencia mensaje="SUG-03" />

            <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                {visibles.length === 0 ? (
                    <EstadoVacio mensaje="VAC-13" />
                ) : (
                    <Tarjeta className="panel-admin__tarjeta">
                        <ul className="panel-admin__lista">
                            {visibles.map((u) => (
                                <FilaLista
                                    key={u.id_usuario}
                                    forma="avatar"
                                    foto={u.foto_perfil}
                                    titulo={nombreCompleto(u)}
                                    secundario={`Matrícula ${u.matricula}`}
                                    opciones={[
                                        { etiqueta: 'Eliminar usuario', icono: 'basura', peligro: true, alPulsar: () => setAEliminar(u) },
                                    ]}
                                />
                            ))}
                        </ul>
                    </Tarjeta>
                )}
            </EstadoCarga>

            {aEliminar && (
                <VentanaBaja
                    tipo="usuario"
                    nombre={nombreCompleto(aEliminar)}
                    ejecutar={() => darBajaUsuario({ idUsuario: aEliminar.id_usuario })}
                    alTerminar={alTerminarBaja}
                    alCancelar={() => setAEliminar(null)}
                />
            )}
        </>
    )
}

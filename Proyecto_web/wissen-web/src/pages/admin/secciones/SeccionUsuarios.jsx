import { useEffect, useState } from 'react'
import Campo from '../../../components/Campo'
import EstadoVacio from '../../../components/EstadoVacio'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import VentanaBaja from '../../../components/admin/VentanaBaja'
import { useAuth } from '../../../context/useAuth'
import { darBajaUsuario, listarUsuarios } from '../../../services/usuarios'
import EstadoCarga from '../apoyo/EstadoCarga'
import { MATRICULA_MAESTRO, nombreCompleto } from '../apoyo/datosAdmin'
import { useCarga } from '../apoyo/useCarga'

const TONO_ROL = { administrador: 'morado', vendedor: 'menta', usuario: 'azul' }

// Sección «Usuarios» · listarUsuarios + darBajaUsuario. La búsqueda se hace aquí, en el cliente.
export default function SeccionUsuarios({ alAvisar, alContar }) {
  const { usuario: yo } = useAuth()
  const [texto, setTexto] = useState('')
  const [aEliminar, setAEliminar] = useState(null)

  const { datos: usuarios, error, cargando, recargar } = useCarga(listarUsuarios)

  useEffect(() => {
    if (usuarios) alContar(usuarios.length)
  }, [usuarios, alContar])

  const consulta = texto.trim().toLowerCase()
  const visibles = (usuarios ?? []).filter(
    (u) => nombreCompleto(u).toLowerCase().includes(consulta) || (u.matricula ?? '').toLowerCase().includes(consulta),
  )

  function alTerminarBaja() {
    setAEliminar(null)
    alAvisar('AVI-02')
    recargar()
  }

  return (
    <>
      <Sugerencia mensaje="SUG-03" />
      <Campo
        className="panel-admin__buscador"
        aria-label="Buscar usuarios por nombre o matrícula"
        placeholder="Buscar por nombre o matrícula"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />

      <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
        {visibles.length === 0 ? (
          <EstadoVacio mensaje="VAC-13" />
        ) : (
          <ul className="panel-admin__lista">
            {visibles.map((u) => {
              // Ni tu propia cuenta ni el maestro llevan menú ⋮
              const protegido = u.id_usuario === yo?.id_usuario || u.matricula === MATRICULA_MAESTRO
              return (
                <FilaLista
                  key={u.id_usuario}
                  usarAvatar
                  foto={u.foto_perfil}
                  titulo={nombreCompleto(u)}
                  secundario={u.matricula}
                  etiquetas={[{ texto: u.rol, tono: TONO_ROL[u.rol] ?? 'azul' }]}
                  opciones={
                    protegido ? undefined : [{ etiqueta: 'Dar de baja', peligro: true, alPulsar: () => setAEliminar(u) }]
                  }
                />
              )
            })}
          </ul>
        )}
      </EstadoCarga>

      {aEliminar && (
        <VentanaBaja
          titulo="¿Dar de baja esta cuenta?"
          texto={`Se borrará la cuenta de ${nombreCompleto(aEliminar)} (${aEliminar.matricula}). Esta acción no se puede deshacer.`}
          ejecutar={() => darBajaUsuario({ idUsuario: aEliminar.id_usuario })}
          alTerminar={alTerminarBaja}
          alCancelar={() => setAEliminar(null)}
        />
      )}
    </>
  )
}

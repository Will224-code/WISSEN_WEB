import { useEffect, useState } from 'react'
import Boton from '../../../components/Boton'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import VentanaBaja from '../../../components/admin/VentanaBaja'
import VentanaCampo from '../../../components/admin/VentanaCampo'
import { useAuth } from '../../../context/useAuth'
import { agregarAdministrador, darBajaAdministrador, listarAdministradores } from '../../../services/administracion'
import EstadoCarga from '../apoyo/EstadoCarga'
import { MATRICULA_MAESTRO, nombreCompleto } from '../apoyo/datosAdmin'
import { useCarga } from '../apoyo/useCarga'

// Sección «Administradores» · listar, agregar por matrícula y dar de baja. El maestro no lleva menú ⋮.
export default function SeccionAdministradores({ alAvisar, alContar }) {
  const { usuario: yo } = useAuth()
  const { datos: administradores, error, cargando, recargar } = useCarga(listarAdministradores)
  // ventana: null | { tipo: 'agregar' } | { tipo: 'baja', administrador }
  const [ventana, setVentana] = useState(null)

  useEffect(() => {
    if (administradores) alContar(administradores.length)
  }, [administradores, alContar])

  async function agregar(matricula) {
    const { datos, error: errorAgregar } = await agregarAdministrador({ matricula })
    if (errorAgregar) return { error: errorAgregar }
    setVentana(null)
    // Si no se pudo leer el nombre, el aviso usa la matrícula
    alAvisar('AVI-05', { nombre: datos?.nombre ?? matricula.trim() })
    recargar()
    return { error: null }
  }

  return (
    <>
      <Sugerencia mensaje="SUG-05" />
      <div className="panel-admin__cabecera">
        <Boton variante="opciones" onClick={() => setVentana({ tipo: 'agregar' })}>
          Agregar administrador
        </Boton>
      </div>

      <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
        <ul className="panel-admin__lista">
          {(administradores ?? []).map((admin) => {
            const esMaestro = admin.matricula === MATRICULA_MAESTRO
            // Ni el maestro ni tu propia cuenta llevan menú ⋮
            const protegido = esMaestro || admin.id_usuario === yo?.id_usuario
            return (
              <FilaLista
                key={admin.id_usuario}
                usarAvatar
                foto={admin.foto_perfil}
                titulo={nombreCompleto(admin)}
                secundario={admin.matricula}
                etiquetas={esMaestro ? [{ texto: 'Maestro', tono: 'morado' }] : []}
                opciones={
                  protegido
                    ? undefined
                    : [{ etiqueta: 'Dar de baja', peligro: true, alPulsar: () => setVentana({ tipo: 'baja', administrador: admin }) }]
                }
              />
            )
          })}
        </ul>
      </EstadoCarga>

      {ventana?.tipo === 'agregar' && (
        <VentanaCampo
          icono="usuario"
          titulo="Agregar administrador"
          texto="Escribe la matrícula de la persona que será administradora."
          etiqueta="Matrícula"
          marcador="Matrícula del usuario"
          textoConfirmar="Agregar"
          alEnviar={agregar}
          alCancelar={() => setVentana(null)}
        />
      )}

      {ventana?.tipo === 'baja' && (
        <VentanaBaja
          titulo="¿Dar de baja a este administrador?"
          texto={`${nombreCompleto(ventana.administrador)} dejará de ser administrador. Seguirá teniendo su cuenta de usuario.`}
          ejecutar={() => darBajaAdministrador({ idUsuario: ventana.administrador.id_usuario })}
          alTerminar={() => {
            setVentana(null)
            alAvisar('AVI-02')
            recargar()
          }}
          alCancelar={() => setVentana(null)}
        />
      )}
    </>
  )
}

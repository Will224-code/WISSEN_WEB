import { User } from 'lucide-react'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/comunes/avatar.css'

// tamano: chico (32), normal (40) o grande (112). Con alPulsar es un botón, si no una figura.
export default function ComponenteImagenAvatar({
    foto,
    tamano = 'normal',
    alPulsar,
    etiqueta = 'Foto de perfil',
    className = '',
}) {
    const clases = armarClases(['avatar', tamano !== 'normal' && `avatar--${tamano}`, className])

    const contenido = foto ? (
        <img className="avatar__foto" src={foto} alt="" />
    ) : (
        <User className="avatar__icono" strokeWidth={2} aria-hidden="true" focusable="false" />
    )

    if (alPulsar) {
        return (
            <button type="button" className={clases} onClick={alPulsar} aria-label={etiqueta} title={etiqueta}>
                {contenido}
            </button>
        )
    }

    return <span className={clases}>{contenido}</span>
}

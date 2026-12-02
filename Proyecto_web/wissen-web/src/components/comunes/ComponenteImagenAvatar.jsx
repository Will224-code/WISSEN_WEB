import { User } from 'lucide-react'
import '../../styles/componentes/comunes/avatar.css'

// tamano: chico (32) | normal (40) | grande (112)
// Si recibe alPulsar es un botón; si no, una figura sin acción.
export default function ComponenteImagenAvatar({
    foto,
    tamano = 'normal',
    alPulsar,
    etiqueta = 'Foto de perfil',
    className = '',
}) {
    const clases = ['avatar', tamano !== 'normal' && `avatar--${tamano}`, className].filter(Boolean).join(' ')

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

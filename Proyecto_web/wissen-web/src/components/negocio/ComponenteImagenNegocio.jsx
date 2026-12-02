import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/negocio/foto-negocio.css'

// Foto del negocio (o ícono de tienda si no tiene). tamano: chico (40) | normal (64) | grande (96)
export default function ComponenteImagenNegocio({ foto, tamano = 'normal', className = '' }) {
    const clases = ['foto-negocio', `foto-negocio--${tamano}`, className].filter(Boolean).join(' ')
    return (
        <span className={clases}>
            {foto ? (
                <img className="foto-negocio__imagen" src={foto} alt="" />
            ) : (
                <ComponenteIconoSimbolo nombre="tienda" tamano={tamano === 'chico' ? 'normal' : 'grande'} />
            )}
        </span>
    )
}

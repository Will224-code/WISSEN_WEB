import '../../styles/componentes/estructura/pestanas.css'

// variante: separador (cuelgan de la barra azul) | administrador (sobre la barra morada)
// pestanas: [{ id, etiqueta, contador? }] · activa: id · alElegir(id)
export default function ComponenteMenuPestanas({
    variante = 'separador',
    pestanas,
    activa,
    alElegir,
    etiqueta = 'Secciones',
    className = '',
}) {
    return (
        <div
            className={['pestanas', `pestanas--${variante}`, className].filter(Boolean).join(' ')}
            role="tablist"
            aria-label={etiqueta}
        >
            {pestanas.map((pestana) => {
                const esActiva = pestana.id === activa
                return (
                    <button
                        key={pestana.id}
                        type="button"
                        role="tab"
                        aria-selected={esActiva}
                        className={['pestanas__boton', esActiva && 'es-activa'].filter(Boolean).join(' ')}
                        onClick={() => alElegir?.(pestana.id)}
                    >
                        {pestana.etiqueta}
                        {pestana.contador !== undefined && <span className="pestanas__contador">{pestana.contador}</span>}
                    </button>
                )
            })}
        </div>
    )
}

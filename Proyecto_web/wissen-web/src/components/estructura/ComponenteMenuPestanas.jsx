import '../../styles/piezas/pestanas.css'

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
            {pestanas.map((p) => {
                const esActiva = p.id === activa
                return (
                    <button
                        key={p.id}
                        type="button"
                        role="tab"
                        aria-selected={esActiva}
                        className={['pestanas__boton', esActiva && 'es-activa'].filter(Boolean).join(' ')}
                        onClick={() => alElegir?.(p.id)}
                    >
                        {p.etiqueta}
                        {p.contador !== undefined && <span className="pestanas__contador">{p.contador}</span>}
                    </button>
                )
            })}
        </div>
    )
}

import {
    Calendar,
    Camera,
    ChevronLeft,
    ChevronRight,
    CircleCheck,
    Ellipsis,
    EllipsisVertical,
    Eye,
    Image as Imagen,
    Inbox,
    Lightbulb,
    Link as Enlace,
    LoaderCircle,
    Lock,
    LogOut,
    MessageCircle,
    NotebookPen,
    Pencil,
    Phone,
    Plus,
    Search,
    Star,
    Store,
    Tag,
    Trash2,
    TriangleAlert,
    Upload,
    User,
    X,
} from 'lucide-react'
import '../../styles/componentes/comunes/elementos-basicos.css'

// Nombre en el boceto -> ícono de Lucide (ver bases del diseño, sección 7)
const ICONOS = {
    libreta: NotebookPen,
    usuario: User,
    tienda: Store,
    atras: ChevronLeft,
    siguiente: ChevronRight,
    mas: Plus,
    salir: LogOut,
    etiqueta: Tag,
    candado: Lock,
    opciones: EllipsisVertical,
    camara: Camera,
    subir: Upload,
    ver: Eye,
    basura: Trash2,
    lapiz: Pencil,
    enlace: Enlace,
    telefono: Phone,
    mensaje: MessageCircle,
    estrella: Star,
    calendario: Calendar,
    alerta: TriangleAlert,
    idea: Lightbulb,
    cerrar: X,
    imagen: Imagen,
    buscar: Search,
    bandeja: Inbox,
    cargando: LoaderCircle,
    listo: CircleCheck,
    puntos: Ellipsis,
}

// tamano: 'chico' (16) | 'normal' (20) | 'grande' (28)
export default function ComponenteIconoSimbolo({ nombre, tamano = 'normal', relleno = false, className = '' }) {
    const Componente = ICONOS[nombre]
    if (!Componente) return null

    const clases = ['icono', tamano !== 'normal' && `icono--${tamano}`, className]
        .filter(Boolean)
        .join(' ')

    return (
        <Componente
            className={clases}
            strokeWidth={2}
            fill={relleno ? 'currentColor' : 'none'}
            aria-hidden="true"
            focusable="false"
        />
    )
}

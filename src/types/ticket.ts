export type Estado = 'abierto' | 'en curso' | 'resuelto';

export type Prioridad = 'alta' | 'media' | 'baja';

export type TipoTicket =
  | 'error'
  | 'solicitud de cambio'
  | 'duda sin respuesta';

export type TipoCorreo = 'resuelto' | 'detalle';

export interface Ticket {
  numero: string;
  creado_en: string;
  usuario_nombre: string;
  usuario_correo: string;
  rol: string;
  tipo: TipoTicket;
  prioridad: Prioridad;
  resumen: string;
  datos: string;
  estado: Estado;
  session_id: string;
  resuelto_en?: string | null;
}

export interface Mensaje {
  rol: 'usuario' | 'agente';
  texto: string;
  fecha: string;
}

export interface Borrador {
  asunto: string;
  cuerpo: string;
}
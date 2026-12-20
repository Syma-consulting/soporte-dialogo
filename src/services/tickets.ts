import { demoTickets, demoMessages } from '@/lib/demo';
import type {
  Ticket,
  Estado,
  Mensaje,
  Borrador,
  TipoCorreo
} from '@/types/ticket';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const isDemo = !API_URL;

// Cliente HTTP centralizado
async function requestApi<T>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error('API no configurada');
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      ...payload,
      action
    })
  });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// Obtener tickets
export async function listTickets(): Promise<Ticket[]> {
  if (isDemo) {
    return demoTickets.map(t => ({ ...t }));
  }

  const data = await requestApi<{ tickets: Ticket[] }>(
    'listar_tickets'
  );

  if (!Array.isArray(data.tickets)) {
    throw new Error('Formato de tickets inválido');
  }

  return data.tickets;
}

// Actualizar estado
export async function updateTicket(
  numero: string,
  estado: Estado
): Promise<void> {
  if (isDemo) return;

  const data = await requestApi<{ success: boolean }>(
    'actualizar_ticket',
    { numero, estado }
  );

  if (!data.success) {
    throw new Error('No se pudo actualizar el ticket');
  }
}

// Obtener conversación
export async function getConversation(
  t: Ticket
): Promise<Mensaje[]> {
  if (isDemo) return demoMessages(t);

  const data = await requestApi<{ mensajes: Mensaje[] }>(
    'obtener_conversacion',
    { session_id: t.session_id }
  );

  if (!Array.isArray(data.mensajes)) {
    throw new Error('Formato de conversación inválido');
  }

  return data.mensajes;
}

// Generar borrador
export async function getDraft(
  t: Ticket,
  tipo: TipoCorreo
): Promise<Borrador> {
  if (isDemo) {
    return {
      asunto: `Caso ${t.numero}`,
      cuerpo: 'Correo de prueba.'
    };
  }

  const data = await requestApi<Borrador>(
    'generar_borrador',
    {
      numero: t.numero,
      tipo_correo: tipo
    }
  );

  if (
    typeof data.asunto !== 'string' ||
    typeof data.cuerpo !== 'string'
  ) {
    throw new Error('Borrador inválido');
  }

  return data;

}

  export async function sendEmail(
  numero: string,
  to: string,
  asunto: string,
  cuerpo: string
): Promise<void> {
  if (isDemo) {
    throw new Error('Envío no disponible en modo demo');
  }

  const data = await requestApi<{ success: boolean }>(
  'enviar_correo',
    {
        numero,
        to,
        asunto,
        cuerpo
    }
  );

  if (!data.success) {
    throw new Error('No se pudo enviar el correo');
  }
}
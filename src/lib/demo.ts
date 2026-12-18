import type { Ticket, Mensaje } from '@/types/ticket';
const date = (d:number) => `2026-12-${String(d).padStart(2,'0')}T12:00:00-03:00`;
const cases: Pick<Ticket,'resumen'|'estado'|'prioridad'|'tipo'>[] = [
{resumen:'El bloque ¿Cómo estamos? no muestra respuestas del formulario.',estado:'abierto',prioridad:'media',tipo:'error'},
{resumen:'No llega el correo para restablecer la contraseña.',estado:'en curso',prioridad:'alta',tipo:'error'},
{resumen:'Las respuestas del formulario de ánimo no aparecen.',estado:'abierto',prioridad:'media',tipo:'error'},
{resumen:'Error al importar audiencias desde Excel.',estado:'abierto',prioridad:'media',tipo:'error'},
{resumen:'Solicita elegir el período de los indicadores.',estado:'abierto',prioridad:'baja',tipo:'solicitud de cambio'},
{resumen:'Problema de recuperación de contraseña solucionado.',estado:'resuelto',prioridad:'alta',tipo:'error'}];
export const demoTickets:Ticket[] = cases.map((c,i)=>({...c,numero:`DO-000${6-i}`,creado_en:date(18-i),usuario_nombre:`Usuario demo ${i+1}`,usuario_correo:`demo${i+1}@example.com`,rol:'Ejecutor del Diálogo',datos:'Comentario: Caso ficticio para demostración.',session_id:`demo-${i+1}`,resuelto_en:c.estado==='resuelto'?date(18):null}));
export const demoMessages = (t:Ticket):Mensaje[] => [{rol:'usuario',texto:t.resumen,fecha:t.creado_en},{rol:'agente',texto:'Gracias por informar. Derivaremos este caso al equipo de soporte.',fecha:t.creado_en}];

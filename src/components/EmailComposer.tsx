'use client';

import { useState } from 'react';
import { getDraft, sendEmail, isDemo } from '@/services/tickets';
import type { Ticket, TipoCorreo, Borrador } from '@/types/ticket';

export default function EmailComposer({ ticket }: { ticket: Ticket }) {
  const [draft, setDraft] = useState<Borrador | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [to, setTo] = useState(ticket.usuario_correo || '');

  const validEmail = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to.trim());

  async function generate(tipo: TipoCorreo) {
    setBusy(true);
    setNotice('');
    setError('');
    setDraft(null);
    setSent(false);

    try {
      setDraft(await getDraft(ticket, tipo));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Error al generar el borrador'
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSend() {
    if (!draft || sending || sent || isDemo) return;

    if (!to.trim() || !draft.asunto.trim() || !draft.cuerpo.trim()) {
      setError('Completa todos los campos antes de enviar.');
      return;
    }

    if (!validEmail) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    const confirmed = window.confirm(
      `¿Confirmas el envío del correo a ${to.trim()}?`
    );

    if (!confirmed) return;

    setSending(true);
    setNotice('');
    setError('');

    try {
      await sendEmail(
        ticket.numero,
        to.trim(),
        draft.asunto,
        draft.cuerpo
        );

      setSent(true);
      setNotice('Correo enviado correctamente.');
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'No se pudo enviar el correo'
      );
    } finally {
      setSending(false);
    }
  }

  async function handleCopy() {
    if (!draft) return;

    try {
      await navigator.clipboard.writeText(
        `${draft.asunto}\n\n${draft.cuerpo}`
      );

      setNotice('Texto copiado correctamente.');
    } catch {
      setError('No se pudo copiar el texto.');
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
        <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900">
            Redacción de correo
            </h3>
            <p className="text-sm text-slate-500">
            {isDemo
                ? 'Borradores simulados.'
                : 'Borrador generado mediante Claude.'}{' '}
            Elige una acción para generar una propuesta de correo y luego revísala antes de enviarla.
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
            type="button"
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={busy || sending || ticket.estado !== 'resuelto'}
            onClick={() => generate('resuelto')}
            >
            <div className="font-medium text-slate-900">
                Avisar que está resuelto
            </div>
            <div className="mt-1 text-xs text-slate-500">
                Genera un correo para informar que el caso ya fue resuelto.
            </div>
            </button>

            <button
            type="button"
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={busy || sending}
            onClick={() => generate('detalle')}
            >
            <div className="font-medium text-slate-900">
                Pedir más detalle
            </div>
            <div className="mt-1 text-xs text-slate-500">
                Genera un correo solicitando información adicional al usuario.
            </div>
            </button>
        </div>

        {ticket.estado !== 'resuelto' && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            Marca el caso como <span className="font-semibold">resuelto</span> para habilitar ese borrador.
            </div>
        )}

        {busy && (
            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Redactando correo…
            </div>
        )}
        </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      {draft && (
        <div className="panel p-4 space-y-3">

          <label className="block text-sm">
            Desde
            <input
              className="control block w-full mt-1 bg-slate-50"
              value="Equipo de Soporte Diálogo"
              readOnly
            />
          </label>

          <label className="block text-sm">
            Para
            <input
              type="email"
              className="control block w-full mt-1"
              value={to}
              placeholder="correo@ejemplo.com"
              disabled={sending || sent}
              onChange={e => setTo(e.target.value)}
            />
            <span className="text-xs text-slate-500">
              Puedes modificar el correo sugerido del ticket.
            </span>
          </label>

          <label className="block text-sm">
            Asunto
            <input
              className="control block w-full mt-1"
              value={draft.asunto}
              disabled={sending || sent}
              onChange={e =>
                setDraft({
                  ...draft,
                  asunto: e.target.value
                })
              }
            />
          </label>

          <label className="block text-sm">
            Mensaje
            <textarea
              className="control block w-full mt-1 min-h-60"
              value={draft.cuerpo}
              disabled={sending || sent}
              onChange={e =>
                setDraft({
                  ...draft,
                  cuerpo: e.target.value
                })
              }
            />
          </label>

          <div className="flex flex-wrap gap-2">

            <button
                className={`primary inline-flex items-center justify-center gap-2
                    transition-all duration-300 disabled:cursor-not-allowed
                    ${sent
                    ? '!bg-green-600 !border-green-600 !text-white'
                    : sending
                        ? 'opacity-70'
                        : ''
                    }`}
                disabled={
                    sending ||
                    sent ||
                    isDemo ||
                    !validEmail ||
                    !draft.asunto.trim() ||
                    !draft.cuerpo.trim()
                }
                onClick={handleSend}
                >
                {sending ? (
                    <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Enviando correo...
                    </>
                ) : sent ? (
                    <>
                    <span>✓</span>
                    Correo enviado
                    </>
                ) : (
                    'Enviar correo'
                )}
                </button>

            <button
              className="control"
              onClick={handleCopy}
              disabled={sending}
            >
              Copiar texto
            </button>

          </div>
        </div>
      )}
    </div>
  );
}

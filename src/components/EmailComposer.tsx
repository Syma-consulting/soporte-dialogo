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

      <p className="text-sm text-slate-500">
        {isDemo
          ? 'Borradores simulados.'
          : 'Borrador generado mediante n8n y Claude.'}
        {' '}Revisa el contenido antes de enviarlo.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <button
          className="control text-left"
          disabled={busy || sending || ticket.estado !== 'resuelto'}
          onClick={() => generate('resuelto')}
        >
          Avisar que está resuelto
        </button>

        <button
          className="control text-left"
          disabled={busy || sending}
          onClick={() => generate('detalle')}
        >
          Pedir más detalle
        </button>
      </div>

      {ticket.estado !== 'resuelto' && (
        <p className="text-xs text-slate-500">
          Marca el caso como resuelto para habilitar ese borrador.
        </p>
      )}

      {busy && (
        <p className="text-sm text-slate-500">
          Redactando correo…
        </p>
      )}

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
              className="primary disabled:opacity-50 disabled:cursor-not-allowed"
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
              {sending
                ? 'Enviando correo…'
                : sent
                  ? 'Correo enviado'
                  : 'Enviar correo'}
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

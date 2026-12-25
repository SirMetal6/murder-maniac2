import { useRef, useState } from 'react';
import type { Backup } from '../../supabase/functions/_shared/api.ts';
import { request } from './client';
import { Panel, when, type Ask } from './ui';

export function Backups({ onRestore, ask }: { onRestore: () => Promise<void>; ask: Ask }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState('');
  const save = async () => {
    setState('Preparo la copia…');
    try {
      const { backup } = await request({ type: 'backup' });
      const name = `murder-maniac-${new Date(backup!.at).toISOString().slice(0, 16).replace(/[T:]/g, '-')}.json`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }));
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      setState(`Copia pronta: ${name}`);
    } catch (e) {
      setState((e as Error).message);
    }
  };
  const restore = async (file?: File) => {
    if (!file) return;
    let copy: Backup;
    try {
      copy = JSON.parse(await file.text());
      if (copy.app !== 'murder-maniac') throw new Error();
    } catch {
      return setState('Questo file non è una copia di Murder Maniac.');
    }
    if (!(await ask({ title: 'Tornare a questa copia?', text: `La partita torna a com’era: ${when(copy.at)}. Tutto quello che è successo dopo si perde.`, yes: 'Ripristina' }))) return;
    try {
      await request({ type: 'restore', file: copy });
      await onRestore();
      setState('Partita ripristinata.');
    } catch (e) {
      setState((e as Error).message);
    }
  };
  return (
    <Panel fold="closed" title="Copia di sicurezza">
      <p>Salva la partita in un file e rimettila com’era se qualcosa va storto. Il file è cifrato: appunti e chat private non si leggono. Le foto non sono comprese.</p>
      <button type="button" className="btn btn-red" onClick={save}>Scarica una copia</button>
      <input ref={input} type="file" accept="application/json,.json" hidden aria-label="File della copia" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ''; }} />
      <button type="button" className="btn btn-quiet" onClick={() => input.current!.click()}>Ripristina da un file</button>
      <p role="status">{state}</p>
    </Panel>
  );
}

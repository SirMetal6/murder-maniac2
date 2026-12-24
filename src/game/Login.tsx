import { useState, type FormEvent } from 'react';
import { Figure } from '../ui/Figure';
import { request, setToken } from './client';

export function Login({ onEnter }: { onEnter: () => void }) {
  const [master, setMaster] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { token } = await request({ type: 'login', name: master ? 'Mastermind' : name, code });
      setToken(token!);
      onEnter();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <section className="finale login">
      <h1>{master ? 'Di nuovo tu, Mastermind.' : 'Chi va là?'}</h1>
      <form onSubmit={submit}>
        {!master && (
          <label className="field">Il tuo nome
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" autoCapitalize="words" required maxLength={24} />
          </label>
        )}
        <label className="field">{master ? 'Password' : 'Codice di 6 cifre'}
          <input key={String(master)} className={master ? undefined : 'code'} type={master && !show ? 'password' : 'text'} inputMode={master ? undefined : 'numeric'} value={code} onChange={(e) => setCode(e.target.value)} autoComplete={master ? 'current-password' : 'off'} autoCapitalize="none" autoCorrect="off" spellCheck={false} required maxLength={master ? 200 : 9} aria-describedby="login-error" />
        </label>
        {master && <label className="show-code"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />Mostra la password</label>}
        <p id="login-error" className="login-error" role="alert">{error}</p>
        <button className="btn btn-ink" disabled={busy}>{busy ? 'Un attimo…' : 'Entra'}</button>
        <button type="button" className="btn btn-line" onClick={() => { setMaster(!master); setCode(''); setError(''); }}>{master ? 'Sono un giocatore' : 'Sono il Mastermind'}</button>
      </form>
      <div className="peek"><Figure id="maniac" /></div>
    </section>
  );
}

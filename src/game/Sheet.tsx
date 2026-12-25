import { useEffect, useRef, type ReactNode } from 'react';

/** Pagina a tutto schermo sopra la partita. Non è mai grid o flex: Safari la deformerebbe. */
export function Sheet({ title, onClose, children, foot }: { title: string; onClose: () => void; children: ReactNode; foot?: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
  }, []);
  return (
    <dialog ref={box} tabIndex={-1} className="page" aria-labelledby="page-title" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <header className="page-top"><h2 id="page-title">{title}</h2><button type="button" className="round" aria-label="Chiudi" onClick={onClose}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
      <div className="page-body">{children}</div>
      {foot && <footer className="page-foot">{foot}</footer>}
    </dialog>
  );
}

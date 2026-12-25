import { useRef, useState } from 'react';
import { request } from './client';

/** Rimpicciolisce sul telefono: più leggera da mandare, e senza la posizione nascosta nel file. */
async function shrink(file: File): Promise<string> {
  const src = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    for (const [side, quality] of [[1280, 0.8], [1080, 0.7], [800, 0.6]]) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
      const paint = canvas.getContext('2d')!;
      paint.fillStyle = '#fff';
      paint.fillRect(0, 0, canvas.width, canvas.height);
      paint.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/jpeg', quality).split(',')[1];
      if (data.length < 600_000) return data;
    }
  } finally {
    URL.revokeObjectURL(src);
  }
  throw new Error('troppo grande');
}

export function PhotoField({ photo, onChange }: { photo: { id: string; src: string } | null; onChange: (p: { id: string; src: string } | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState('');
  const pick = async (file?: File) => {
    if (!file) return;
    setState('Preparo la foto…');
    let data: string;
    try {
      data = await shrink(file);
    } catch {
      return setState('Non riesco ad aprire questa foto. Provane un’altra.');
    }
    try {
      const { photo: id } = await request({ type: 'photo', data });
      onChange({ id: id!, src: `data:image/jpeg;base64,${data}` });
      setState('');
    } catch (e) {
      setState((e as Error).message);
    }
  };
  return (
    <div className="photo-field">
      <input ref={input} type="file" accept="image/*" hidden aria-label="Foto indizio" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
      {photo && <img className="photo-clue" src={photo.src} alt="La foto che stai per mandare" />}
      <div className="buttons"><button type="button" className="mini" onClick={() => input.current!.click()}>{photo ? 'Cambia foto' : 'Aggiungi una foto indizio'}</button>{photo && <button type="button" className="mini" onClick={() => onChange(null)}>Togli la foto</button>}</div>
      <p role="status">{state}</p>
    </div>
  );
}

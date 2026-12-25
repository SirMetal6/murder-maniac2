/** Il codice sta dopo il cancelletto: non arriva mai ai server né alle anteprime delle chat. */
export type Invite = { name: string; code: string };

export const inviteLink = ({ name, code }: Invite) => `${location.origin === 'null' ? 'file://' : location.origin}${location.pathname}#/entra/${encodeURIComponent(name)}/${code}`;

export function readInvite(hash: string): Invite | null {
  const [, name, code] = hash.match(/^#\/entra\/([^/]+)\/(\d{6})$/) ?? [];
  if (!name) return null;
  try {
    return { name: decodeURIComponent(name).slice(0, 24), code };
  } catch {
    return null;
  }
}

/** Con cosa si è entrati, finché la pagina è aperta: su iPhone l'app installata chiede di nuovo il codice. */
export const entry: { current: Invite | null } = { current: null };
export const pretty = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;

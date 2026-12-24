/** Il nome del gioco: due parole da sei lettere, con un coltello al posto della I. */
export function Wordmark() {
  let n = 0;
  return (
    <h1 className="wordmark">
      <span className="sr">Murder Maniac</span>
      {['MURDER', 'MANIAC'].map((word) => (
        <span key={word} className={`word ${word.toLowerCase()}`} aria-hidden="true">
          {[...word].map((letter, i) =>
            letter === 'I' ? (
              <svg key={i} className="blade" viewBox="0 0 40 116">
                <path fill="var(--handle)" d="M11 4Q20-3 29 4V34H11Z" />
                <path fill="var(--handle)" d="M1 32H39V42H1Z" />
                <path fill="var(--cream)" d="M9 44H31V80Q29 104 9 118Z" />
              </svg>
            ) : (
              <span key={i} className="letter" style={{ ['--i' as string]: n++ }}>{letter}</span>
            ),
          )}
        </span>
      ))}
    </h1>
  );
}

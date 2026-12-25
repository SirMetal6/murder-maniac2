/**
 * Alcune app aprono la pagina in un riquadro che blocca l'invio dei moduli: il browser non avvisa e il pulsante sembra rotto.
 * Qui l'invio parte sempre dal tocco, con gli stessi controlli, senza passare dal browser.
 */
export function startSubmit() {
  document.addEventListener('click', (e) => {
    const button = (e.target as Element).closest?.<HTMLButtonElement>('button');
    const form = button?.form;
    if (!button || !form || button.type !== 'submit' || button.disabled) return;
    e.preventDefault();
    if (form.noValidate || form.reportValidity()) form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

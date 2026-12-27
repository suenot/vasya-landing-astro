// The button on the iOS card copies the prompt in the language the page shows now.
export function initCopyPrompt() {
  document.querySelectorAll<HTMLButtonElement>('.copyPrompt').forEach((button) => {
    const details = button.closest('.downloadCard')?.querySelector<HTMLDetailsElement>('.promptDetails');
    const text = details?.querySelector<HTMLElement>('.promptText');
    if (!details || !text) return;
    let timer = 0;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text.textContent ?? '');
      } catch {
        // No access to the clipboard: show the prompt selected, ready for a copy by hand.
        details.open = true;
        getSelection()?.selectAllChildren(text);
        return;
      }
      button.classList.add('copied');
      clearTimeout(timer);
      timer = window.setTimeout(() => button.classList.remove('copied'), 2000);
    });
  });
}

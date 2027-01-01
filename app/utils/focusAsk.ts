/** Closing the chat hands focus back to the Ask button in the paper's masthead. */
export function focusAskButton() {
  document.querySelector<HTMLElement>('[data-ask]')?.focus({ preventScroll: true })
}

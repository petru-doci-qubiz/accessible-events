/**
 * After a failed submit, moves focus to the first field marked
 * aria-invalid="true" in the form, so keyboard and screen reader users land
 * on the problem and hear its error (linked via aria-describedby).
 *
 * Waits a frame so React has rendered the new aria-invalid attributes.
 */
export function focusFirstInvalid(form: HTMLFormElement | null): void {
  requestAnimationFrame(() => {
    form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  });
}

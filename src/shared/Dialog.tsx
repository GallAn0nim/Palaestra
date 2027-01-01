import { type ReactNode, type SyntheticEvent, useId, useLayoutEffect, useRef } from 'react';
import styles from './Dialog.module.css';
import { IconButton } from './IconButton';

type DialogProps = {
  title: string;
  closeLabel: string;
  footer?: ReactNode;
  children: ReactNode;
  /** With 'closerequest' a tap outside does not close the dialog, so that a form is not lost by accident. */
  closedBy?: 'any' | 'closerequest';
  onClose: () => void;
};

/** Open for as long as it is rendered. The browser keeps the focus inside and gives it back afterwards. */
export function Dialog({ title, closeLabel, footer, children, closedBy = 'any', onClose }: DialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  function reportClose(event: SyntheticEvent<HTMLDialogElement>) {
    // Strict Mode closes and reopens the dialog on mount; that late event is not a real close.
    if (!event.currentTarget.open) {
      onClose();
    }
  }

  // Safari closes on Escape without telling a focused field that it was left, which would lose the typed value.
  function leaveFocusedField() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      closedby={closedBy}
      onCancel={leaveFocusedField}
      onClose={reportClose}
    >
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <IconButton icon="close" label={closeLabel} onClick={() => dialogRef.current?.close()} />
      </header>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Safari scrolls only a focused element with the keyboard. */}
      <section className={styles.body} aria-labelledby={titleId} tabIndex={0}>
        {children}
      </section>
      {footer !== undefined && <footer className={styles.footer}>{footer}</footer>}
    </dialog>
  );
}

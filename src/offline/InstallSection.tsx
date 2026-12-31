import { useRef } from 'react';
import { useWorkouts } from '@/history/useWorkouts';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import styles from './InstallSection.module.css';
import { openInstallPrompt, useInstall } from './useInstall';

export function InstallSection() {
  const { texts } = useLanguage();
  const install = useInstall();
  const headingRef = useRef<HTMLHeadingElement>(null);

  async function startInstalling() {
    await openInstallPrompt();
    // The button is gone now, and the focus has to stay in the dialog.
    headingRef.current?.focus();
  }

  if (install === 'opened') {
    return null;
  }

  return (
    <section className={styles.section} aria-labelledby="install-title">
      <h3 ref={headingRef} id="install-title" className={styles.title} tabIndex={-1}>
        {texts.install.title}
      </h3>
      {install === 'adding' && <output className={styles.text}>{texts.install.adding}</output>}
      {install === 'added' && <output className={styles.text}>{texts.install.added}</output>}
      {install === 'promptReady' && (
        <>
          <p className={styles.text}>{texts.install.benefit}</p>
          <Button onClick={() => void startInstalling()}>{texts.install.install}</Button>
        </>
      )}
      {install === 'appleInstructions' && <AppleInstructions />}
      {install === 'generalInstructions' && (
        <p className={styles.text}>
          {texts.install.benefit} {texts.install.general}
        </p>
      )}
    </section>
  );
}

function AppleInstructions() {
  const { texts } = useLanguage();
  const history = useWorkouts();
  const hasWorkouts = history.state === 'ready' && history.workouts.length > 0;

  return (
    <>
      <p className={styles.text}>{texts.install.benefit}</p>
      {hasWorkouts && <p className={styles.warning}>{texts.install.exportFirst}</p>}
      <ol className={styles.steps}>
        {texts.install.appleSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
        {hasWorkouts && <li>{texts.install.importAfter}</li>}
      </ol>
    </>
  );
}

import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { Dialog } from '@/shared/Dialog';

type EndQuestionProps = {
  onContinue: () => void;
  onEnd: () => void;
};

export function EndQuestion({ onContinue, onEnd }: EndQuestionProps) {
  const { texts } = useLanguage();
  const { title, message, close, continue: continueLabel, confirm } = texts.session.endQuestion;

  return (
    <Dialog
      title={title}
      closeLabel={close}
      onClose={onContinue}
      footer={
        <>
          <Button onClick={onContinue}>{continueLabel}</Button>
          <Button variant="attention" onClick={onEnd}>
            {confirm}
          </Button>
        </>
      }
    >
      {message}
    </Dialog>
  );
}

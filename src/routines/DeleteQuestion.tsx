import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { Dialog } from '@/shared/Dialog';

type DeleteQuestionProps = {
  name: string;
  onKeep: () => void;
  onDelete: () => void;
};

export function DeleteQuestion({ name, onKeep, onDelete }: DeleteQuestionProps) {
  const { texts } = useLanguage();
  const { title, message, keep, confirm } = texts.routines.deleteQuestion;

  return (
    <Dialog
      title={title}
      closeLabel={keep}
      onClose={onKeep}
      footer={
        <>
          <Button onClick={onKeep}>{keep}</Button>
          <Button variant="attention" onClick={onDelete}>
            {confirm}
          </Button>
        </>
      }
    >
      {message(name)}
    </Dialog>
  );
}

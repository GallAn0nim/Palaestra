import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { expect, test, vi } from 'vitest';
import { Dialog } from './Dialog';

test('is open, named by its title, and reports closing once', async () => {
  const onClose = vi.fn();
  render(
    <StrictMode>
      <Dialog title="Settings" closeLabel="Close settings" onClose={onClose}>
        Content
      </Dialog>
    </StrictMode>,
  );

  expect(screen.getByRole('dialog', { name: 'Settings' })).toHaveTextContent('Content');
  expect(onClose).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole('button', { name: 'Close settings' }));
  expect(onClose).toHaveBeenCalledOnce();
});

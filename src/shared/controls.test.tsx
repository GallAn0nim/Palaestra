import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { IconButton } from './IconButton';
import { Switch } from './Switch';

test('the switch is reached and changed with the keyboard', async () => {
  const onChange = vi.fn();
  render(<Switch label="Sounds" isOn onChange={onChange} />);

  await userEvent.tab();
  expect(screen.getByRole('checkbox', { name: 'Sounds' })).toHaveFocus();

  await userEvent.keyboard(' ');
  expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
});

test('the icon button has a name and works with the keyboard', async () => {
  const onClick = vi.fn();
  render(<IconButton icon="close" label="Close" onClick={onClick} />);

  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();

  await userEvent.keyboard('{Enter}');
  expect(onClick).toHaveBeenCalledOnce();
});

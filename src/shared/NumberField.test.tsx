import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { NumberField } from './NumberField';

const onChange = vi.fn();
const onType = vi.fn();

beforeEach(() => {
  onChange.mockReset();
  onType.mockReset();
  render(
    <NumberField
      label="Rest"
      unit="s"
      value={100}
      min={10}
      max={300}
      rangeMessage="Enter 10 to 300."
      onChange={onChange}
      onType={onType}
    />,
  );
});

async function type(text: string) {
  const field = screen.getByRole('textbox', { name: 'Rest' });
  await userEvent.clear(field);
  await userEvent.type(field, text);

  return field;
}

test('reports a correct number when the person leaves the field', async () => {
  await type('60');
  expect(onChange).not.toHaveBeenCalled();

  await userEvent.tab();
  expect(onChange).toHaveBeenCalledExactlyOnceWith(60);
});

test('reports a correct number on Enter', async () => {
  await type('60{Enter}');

  expect(onChange).toHaveBeenCalledExactlyOnceWith(60);
});

test.each(['9', '301', '', '-20', '60.5', '1e2', 'abc'])('explains the range after leaving with "%s"', async (text) => {
  const field = screen.getByRole('textbox', { name: 'Rest' });
  await userEvent.clear(field);
  await userEvent.type(field, text || '{Backspace}');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();

  await userEvent.tab();
  expect(screen.getByRole('alert')).toHaveTextContent('Enter 10 to 300.');
  expect(field).toBeInvalid();
  expect(field).toHaveValue(text);
  expect(onChange).not.toHaveBeenCalled();
});

test('removes the error as soon as the number is correct', async () => {
  await type('5');
  await userEvent.tab();
  await type('50');

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test.each(['10', '300'])('accepts the limit %s', async (text) => {
  await type(text);
  await userEvent.tab();

  expect(onChange).toHaveBeenCalledExactlyOnceWith(Number(text));
});

test('reports every edit, also a wrong one', async () => {
  await type('50');

  expect(onType.mock.calls).toEqual([[undefined], [undefined], [50]]);
});

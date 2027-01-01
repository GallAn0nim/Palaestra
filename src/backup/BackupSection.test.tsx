import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { deleteWorkout, getAllWorkouts } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { buildRoutine } from '@/routines/fixtures/buildRoutine';
import { saveRoutine } from '@/routines/routineStore';
import { importBackup } from './backupFile';
import { BackupSection } from './BackupSection';
import versionOneBackup from './fixtures/version-1.json';
import { saveFile } from './saveFile';

vi.mock('./saveFile');

const backup = new File([JSON.stringify(versionOneBackup)], 'palaestra-2027-01-17.json', { type: 'application/json' });

beforeEach(async () => {
  vi.stubGlobal('navigator', Object.create(navigator, { languages: { value: ['en'] } }));

  for (const { id } of await getAllWorkouts()) {
    await deleteWorkout(id);
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function openSection() {
  render(
    <LanguageProvider>
      <BackupSection />
    </LanguageProvider>,
  );
}

function allowSharing(share: Navigator['share']) {
  Object.assign(navigator, { canShare: () => true, share });
}

async function chooseFile(file: File) {
  await userEvent.upload(screen.getByLabelText('Backup file'), file);
}

test('cannot export an empty history and says why', async () => {
  openSection();

  expect(await screen.findByText(/There are no workouts or routines yet/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Save backup' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Import backup' })).toBeEnabled();
});

test('saves the whole history to a file', async () => {
  await importBackup(backup);
  openSection();
  await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Save backup' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: 'Save backup' }));

  const file = vi.mocked(saveFile).mock.lastCall?.[0];
  expect(JSON.parse((await file?.text()) ?? '')).toMatchObject({
    app: 'palaestra',
    formatVersion: 1,
    workouts: versionOneBackup.workouts,
  });
  expect(screen.queryByRole('button', { name: 'Share backup' })).not.toBeInTheDocument();
});

test('saves routines when there are no workouts', async () => {
  saveRoutine(buildRoutine());
  openSection();
  await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Save backup' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: 'Save backup' }));

  const file = vi.mocked(saveFile).mock.lastCall?.[0];
  expect(JSON.parse((await file?.text()) ?? '')).toMatchObject({ workouts: [], routines: [buildRoutine()] });
});

test('offers no backup without the workouts when the history cannot be read', async () => {
  vi.spyOn(IDBIndex.prototype, 'getAll').mockImplementation(() => {
    throw new DOMException('Denied', 'UnknownError');
  });
  saveRoutine(buildRoutine());
  openSection();

  expect(await screen.findByText(/a backup cannot be made now/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Save backup' })).toBeDisabled();
});

test('shares the file, and closing the share sheet is not an error', async () => {
  const share = vi.fn(() => Promise.reject(new DOMException('Cancelled', 'AbortError')));
  allowSharing(share);
  await importBackup(backup);
  openSection();
  await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Share backup' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: 'Share backup' }));

  expect(share).toHaveBeenCalledWith({
    files: [expect.objectContaining({ name: expect.stringMatching(/^palaestra-\d{4}-\d{2}-\d{2}\.json$/) })],
  });
  expect(screen.queryByText(/Sharing did not work/)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Save backup' })).toBeEnabled();
});

test('recommends saving to a file when sharing fails', async () => {
  allowSharing(() => Promise.reject(new DOMException('Denied', 'NotAllowedError')));
  await importBackup(backup);
  openSection();
  await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Share backup' })).toBeEnabled());
  await userEvent.click(screen.getByRole('button', { name: 'Share backup' }));

  expect(await screen.findByText(/Sharing did not work/)).toBeVisible();
});

test('says how many workouts were added and how many were there, also for the same file again', async () => {
  openSection();
  await chooseFile(backup);
  expect(
    await screen.findByText(/Workouts added: 2, already there: 0\. Routines added: 0, already there: 0\./),
  ).toBeVisible();
  await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Save backup' })).toBeEnabled());

  await chooseFile(backup);
  expect(await screen.findByText(/Workouts added: 0, already there: 2\./)).toBeVisible();
});

test.each([
  { name: 'another file', content: { hello: 1 }, message: /This is not a Palaestra backup/ },
  { name: 'a newer version', content: { ...versionOneBackup, formatVersion: 2 }, message: /Update the application/ },
  { name: 'a damaged backup', content: { ...versionOneBackup, workouts: [{}] }, message: /This backup is damaged/ },
])('explains why $name is refused', async ({ content, message }) => {
  openSection();
  await chooseFile(new File([JSON.stringify(content)], 'file.json', { type: 'application/json' }));

  expect(await screen.findByText(message)).toBeVisible();
  expect(await getAllWorkouts()).toEqual([]);
});

test('changes nothing but the history', async () => {
  localStorage.setItem('palaestra:settings', '{"strengthRestSeconds":60}');
  localStorage.setItem('palaestra:language', '"en"');
  localStorage.setItem('palaestra:selection', '["cat"]');
  localStorage.setItem('palaestra:chosenRoutine', JSON.stringify(buildRoutine().id));
  localStorage.setItem('palaestra:session', '{"unfinished":true}');
  const before = { ...localStorage };
  openSection();
  await chooseFile(backup);
  await screen.findByText(/Import finished/);

  expect({ ...localStorage }).toEqual(before);
});

test.each([
  { isProtected: false, text: /save a backup regularly/ },
  { isProtected: true, text: /protects this data/ },
])('explains the protection when it is $isProtected', async ({ isProtected, text }) => {
  Object.defineProperty(navigator, 'storage', { value: { persisted: () => Promise.resolve(isProtected) } });
  openSection();

  expect(screen.getByText(/kept only in this browser, on this device/)).toBeVisible();
  expect(await screen.findByText(text)).toBeVisible();
});

import type { Page } from '@playwright/test';

type ImportedStage = { exerciseId: string; number: number; result: string; seconds?: number; reps?: number };

export type ImportedWorkout = { date: string; stages: ImportedStage[]; activeSeconds?: number; startedAt?: string };

/** Fills the history through the import on the empty statistics page. */
export async function importWorkouts(page: Page, workouts: ImportedWorkout[]) {
  const backup = {
    app: 'palaestra',
    formatVersion: 1,
    exportedAt: '2027-01-15T12:00:00.000Z',
    workouts: workouts.map(({ date, ...details }, index) => ({
      id: `3f2a9d10-88f4-4b8e-b0c7-${String(index).padStart(12, '0')}`,
      source: 'session',
      date,
      startedAt: `${date}T08:00:00.000Z`,
      activeSeconds: 600,
      status: 'complete',
      ...details,
    })),
  };

  await page.goto('#/statistics');
  await page.locator('input[type="file"]').evaluate((input: HTMLInputElement, content) => {
    const files = new DataTransfer();
    files.items.add(new File([content], 'backup.json', { type: 'application/json' }));
    input.files = files.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, JSON.stringify(backup));
  await page.getByRole('grid').waitFor();
}

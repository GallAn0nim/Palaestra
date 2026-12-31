/** Asks the browser not to remove the history by itself. The application works the same when it refuses. */
export async function protectStorage(): Promise<void> {
  try {
    if (!(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch {
    return;
  }
}

export async function isStorageProtected(): Promise<boolean> {
  try {
    return await navigator.storage.persisted();
  } catch {
    return false;
  }
}

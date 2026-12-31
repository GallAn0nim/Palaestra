/** Some browsers cannot share files at all, others refuse this kind of file. */
export function canShareFile(file: File): boolean {
  return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
}

/** Opens the share sheet of the system. Closing it without sending is not a failure. */
export async function shareFile(file: File): Promise<'closed' | 'failed'> {
  try {
    await navigator.share({ files: [file] });

    return 'closed';
  } catch (error) {
    return error instanceof DOMException && error.name === 'AbortError' ? 'closed' : 'failed';
  }
}

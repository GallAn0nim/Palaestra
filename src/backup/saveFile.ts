/** Safari reads the file only after the click, so its address has to stay valid for a while. */
const ADDRESS_LIFETIME_MILLISECONDS = 60_000;

/** Saves the file as a download. */
export function saveFile(file: File): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), ADDRESS_LIFETIME_MILLISECONDS);
}

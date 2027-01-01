export const ROUTINES_HASH = '#/routines';

const ROUTINE_PARAMETER = 'routine';

/** The address of the details of a routine. */
export function formatRoutineHash(id: string): string {
  return `${ROUTINES_HASH}?${new URLSearchParams({ [ROUTINE_PARAMETER]: id })}`;
}

/** Returns the id of the routine whose details the address asks for, which may not exist. */
export function parseRoutineHash(hash: string): string | undefined {
  const [path, parameters] = hash.split('?');

  return path === ROUTINES_HASH ? (new URLSearchParams(parameters).get(ROUTINE_PARAMETER) ?? undefined) : undefined;
}

import { useState } from 'react';
import type { Workout } from '@/history/workout';
import { deleteWorkout } from '@/history/workoutStore';

/** Deletes workouts at once and keeps them in memory for as long as the deletion can be undone. */
export function useDeletedWorkouts() {
  const [deletedWorkouts, setDeletedWorkouts] = useState<readonly Workout[]>([]);

  /** Fails when the browser refuses; the workout then stays in the history. */
  async function removeWorkout(workout: Workout): Promise<void> {
    await deleteWorkout(workout.id);
    setDeletedWorkouts((current) => [...current, workout]);
  }

  function forgetWorkout({ id }: Workout) {
    setDeletedWorkouts((current) => current.filter((workout) => workout.id !== id));
  }

  return { deletedWorkouts, removeWorkout, forgetWorkout, forgetAll: () => setDeletedWorkouts([]) };
}

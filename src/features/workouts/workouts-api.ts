import { env } from '../../shared/config/env';

export type WorkoutExercise = {
  id: string;
  name: string;
  reps: number;
  sets: number;
};

export type WorkoutDay = {
  exercises: WorkoutExercise[];
  id: string;
  name: string;
};

export type WorkoutPlan = {
  days: WorkoutDay[];
  description: string;
  id: string;
  name: string;
};

export type CreateWorkoutInput = {
  days: Array<{
    exercises: Array<{
      name: string;
      reps: number;
      sets: number;
    }>;
    name: string;
  }>;
  description: string;
  name: string;
};

type CreateWorkoutResponse = {
  workout: WorkoutPlan;
};

type ListWorkoutsResponse = {
  workouts: WorkoutPlan[];
};

export async function fetchWorkouts(token: string): Promise<WorkoutPlan[]> {
  const response = await fetch(`${env.apiBaseUrl}/workouts`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Unable to load workouts.');
  }

  const body = (await response.json()) as ListWorkoutsResponse;
  return body.workouts;
}

export async function createWorkout(
  token: string,
  workout: CreateWorkoutInput,
): Promise<WorkoutPlan> {
  const response = await fetch(`${env.apiBaseUrl}/workouts`, {
    body: JSON.stringify(workout),
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error('Unable to save workout.');
  }

  const body = (await response.json()) as CreateWorkoutResponse;
  return body.workout;
}

import { createWorkout, fetchWorkouts } from './workouts-api';

describe('workouts-api', () => {
  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_BASE_URL = 'http://localhost:3000';
    global.fetch = jest.fn();
  });

  it('loads workouts for the authenticated trainer', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      json: async () => ({
        workouts: [
          {
            days: [],
            description: 'Chest focus',
            id: 'workout-1',
            name: 'Starter Plan',
          },
        ],
      }),
      ok: true,
    });

    await expect(fetchWorkouts('token-123')).resolves.toEqual([
      {
        days: [],
        description: 'Chest focus',
        id: 'workout-1',
        name: 'Starter Plan',
      },
    ]);

    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3000/workouts', {
      headers: {
        Authorization: 'Bearer token-123',
      },
      method: 'GET',
    });
  });

  it('rejects workout loading errors', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });

    await expect(fetchWorkouts('token-123')).rejects.toThrow('Unable to load workouts.');
  });

  it('creates a workout', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      json: async () => ({
        workout: {
          days: [],
          description: 'Chest focus',
          id: 'workout-1',
          name: 'Starter Plan',
        },
      }),
      ok: true,
    });

    await expect(
      createWorkout('token-123', {
        days: [],
        description: 'Chest focus',
        name: 'Starter Plan',
      }),
    ).resolves.toEqual({
      days: [],
      description: 'Chest focus',
      id: 'workout-1',
      name: 'Starter Plan',
    });

    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3000/workouts', {
      body: JSON.stringify({
        days: [],
        description: 'Chest focus',
        name: 'Starter Plan',
      }),
      headers: {
        Authorization: 'Bearer token-123',
        'Content-Type': 'application/json',
      },
      method: 'POST',
    });
  });

  it('rejects workout save errors', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });

    await expect(
      createWorkout('token-123', {
        days: [],
        description: 'Chest focus',
        name: 'Starter Plan',
      }),
    ).rejects.toThrow('Unable to save workout.');
  });
});

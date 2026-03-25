import { expect, test, type Page } from '@playwright/test';

async function stubAuthenticatedApi(page: Page) {
  const workouts = [
    {
      days: [],
      description: '',
      id: 'seed-workout',
      name: 'Starter Plan',
    },
  ];
  const availabilitySlots = [
    {
      date: '2025-02-06T00:00:00.000Z',
      endTime: '11:45 AM',
      id: 'slot-1',
      sessionName: 'PT',
      startTime: '11:00 AM',
      status: 'OPEN' as const,
    },
    {
      date: '2025-02-06T00:00:00.000Z',
      endTime: '05:30 PM',
      id: 'slot-2',
      sessionName: 'PT',
      startTime: '05:00 PM',
      status: 'OPEN' as const,
    },
  ];

  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      body: JSON.stringify({
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'trainer-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
      contentType: 'application/json',
      status: 200,
    });
  });

  await page.route('**/workouts', async (route) => {
    if (route.request().method() === 'POST') {
      const payload = route.request().postDataJSON() as {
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
      const createdWorkout = {
        days: payload.days.map((day, dayIndex) => ({
          exercises: day.exercises.map((exercise, exerciseIndex) => ({
            id: `exercise-${dayIndex}-${exerciseIndex}`,
            name: exercise.name,
            reps: exercise.reps,
            sets: exercise.sets,
          })),
          id: `day-${dayIndex}`,
          name: day.name,
        })),
        description: payload.description,
        id: `workout-${workouts.length + 1}`,
        name: payload.name,
      };

      workouts.push(createdWorkout);

      await route.fulfill({
        body: JSON.stringify({
          workout: createdWorkout,
        }),
        contentType: 'application/json',
        status: 201,
      });
      return;
    }

    await route.fulfill({
      body: JSON.stringify({
        workouts,
      }),
      contentType: 'application/json',
      status: 200,
    });
  });

  await page.route('**/availability', async (route) => {
    const request = route.request();

    if (request.method() === 'GET') {
      const url = new URL(request.url());
      const date = url.searchParams.get('date');

      await route.fulfill({
        body: JSON.stringify({
          slots: availabilitySlots.filter(
            (slot) => slot.date.slice(0, 10) === date,
          ),
        }),
        contentType: 'application/json',
        status: 200,
      });
      return;
    }

    const payload = route.request().postDataJSON() as {
      dates: string[];
      endTime: string;
      sessionName: string;
      startTime: string;
    };

    await route.fulfill({
      body: JSON.stringify({
        slots: payload.dates.map((date, index) => {
          const slot = {
            date: `${date}T00:00:00.000Z`,
            endTime: payload.endTime,
            id: `slot-${availabilitySlots.length + index + 1}`,
            sessionName: payload.sessionName,
            startTime: payload.startTime,
            status: 'OPEN' as const,
          };

          availabilitySlots.push(slot);
          return slot;
        }),
      }),
      contentType: 'application/json',
      status: 201,
    });
  });

  await page.route('**/availability/*/status', async (route) => {
    const slotId = route.request().url().split('/').slice(-2, -1)[0]!;
    const payload = route.request().postDataJSON() as {
      status: 'OPEN' | 'BUSY';
    };
    const slot = availabilitySlots.find((currentSlot) => currentSlot.id === slotId);

    if (!slot) {
      await route.fulfill({
        body: JSON.stringify({ error: 'Not Found' }),
        contentType: 'application/json',
        status: 404,
      });
      return;
    }

    slot.status = payload.status;

    await route.fulfill({
      body: JSON.stringify({
        slot,
      }),
      contentType: 'application/json',
      status: 200,
    });
  });

  await page.route('**/availability/*', async (route) => {
    if (route.request().method() !== 'DELETE') {
      await route.fallback();
      return;
    }

    const slotId = route.request().url().split('/').pop()!;
    const slotIndex = availabilitySlots.findIndex(
      (currentSlot) => currentSlot.id === slotId,
    );

    if (slotIndex >= 0) {
      availabilitySlots.splice(slotIndex, 1);
    }

    await route.fulfill({
      body: JSON.stringify({ success: true }),
      contentType: 'application/json',
      status: 200,
    });
  });
}

test('unauthenticated users land on the Google login screen first', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByTestId('google-sign-in-button')).toBeVisible();
  await expect(page.getByText('Gym Sign-up')).toBeVisible();
  await expect(page.getByText('Sign Up')).toBeVisible();
  await expect(page.getByText('Welcome! Manage, Track')).toBeVisible();
});

test('a callback token unlocks the protected app shell', async ({ page }) => {
  await stubAuthenticatedApi(page);

  await page.goto('/#token=jwt-value');

  await expect(page.getByText('Workout Management', { exact: true })).toBeVisible();
  await expect(page.getByText('Custom Workout Plans')).toBeVisible();
  await expect(page.getByText('Starter Plan - 0 days')).toBeVisible();
});

test('the hamburger menu exposes the same top navigation links', async ({ page }) => {
  await stubAuthenticatedApi(page);

  await page.goto('/#token=jwt-value');
  await page.getByTestId('menu-button').click();

  await expect(page.getByTestId('side-menu')).toBeVisible();
  await expect(page.getByTestId('side-menu-item-Workout')).toBeVisible();
  await expect(page.getByTestId('side-menu-item-Client')).toBeVisible();
  await expect(page.getByTestId('side-menu-item-Availability')).toBeVisible();
  await expect(page.getByTestId('side-menu-item-Book Slots')).toBeVisible();
});

test('the session stays after reload until explicit logout', async ({ page }) => {
  await stubAuthenticatedApi(page);

  await page.goto('/#token=jwt-value');
  await expect(page.getByText('Custom Workout Plans')).toBeVisible();
  await page.evaluate(() => {
    window.localStorage.setItem(
      'gym-workout-management-auth-session',
      JSON.stringify({
        token: 'jwt-value',
        user: {
          email: 'trainer@adlerclub.tech',
          id: 'trainer-1',
          name: 'Trainer',
          role: 'Trainer',
        },
      }),
    );
  });

  await page.reload();
  await expect(page.getByText('Custom Workout Plans')).toBeVisible({
    timeout: 10000,
  });

  await page.getByTestId('menu-button').click();
  await page.getByTestId('logout-button').click();

  await expect(page.getByText('Sign Up')).toBeVisible();
});

test('top tabs and the plus button open separate views', async ({ page }) => {
  await stubAuthenticatedApi(page);

  await page.goto('/#token=jwt-value');

  await page.getByTestId('tab-Client').click();
  await expect(page.getByTestId('view-client')).toHaveCount(1);

  await page.getByTestId('tab-Availability').click();
  await expect(page.getByText('Set Availability')).toBeVisible();

  await page.getByTestId('tab-Book Slots').click();
  await expect(page.getByText('Book Client Slots')).toBeVisible();

  await page.getByTestId('tab-Workout').click();
  await page.getByTestId('add-workout-button').click();
  await expect(page.getByTestId('workout-name-input')).toBeVisible();
});

test('the book-slots screen filters by date and saves slot status', async ({
  page,
}) => {
  await stubAuthenticatedApi(page);

  await page.goto('/#token=jwt-value');
  await page.getByTestId('tab-Book Slots').click();
  await expect(page.getByText('11:00 AM - 11:45 AM')).toBeVisible();
  await expect(page.getByText('05:00 PM - 05:30 PM')).toBeVisible();
  await page.getByTestId('book-slot-status-button-slot-1').click();
  await expect(page.getByText('Busy')).toBeVisible();
});

test('the availability form creates repeated trainer availability slots', async ({
  page,
}) => {
  await stubAuthenticatedApi(page);

  await page.goto('/#token=jwt-value');
  await page.getByTestId('tab-Availability').click();
  await page.getByTestId('availability-repeat-toggle').click();
  await page.getByTestId('availability-date-cell-2025-02-06').click();
  await page.getByTestId('availability-date-cell-2025-02-13').click();
  await page.getByTestId('availability-start-time-input').fill('11:30 AM');
  await page.getByTestId('availability-end-time-input').fill('11:45 AM');
  await page.getByTestId('availability-session-name-input').fill('PT');
  await page.getByTestId('create-availability-button').click();

  await expect(page.getByTestId('availability-start-time-input')).toHaveValue('');
  await expect(page.getByTestId('availability-session-name-input')).toHaveValue('');
});

test('the add workout form creates a persisted workout in the list', async ({ page }) => {
  await stubAuthenticatedApi(page);

  await page.goto('/#token=jwt-value');
  await page.getByTestId('add-workout-button').click();
  await page.getByTestId('workout-name-input').fill('Beginner Plan');
  await page.getByTestId('day-name-input-0').fill('Chest');
  await page.getByTestId('exercise-name-input-0-0').fill('Bench Press');
  await page.getByTestId('exercise-sets-input-0-0').fill('4');
  await page.getByTestId('exercise-reps-input-0-0').fill('10');
  await page.getByTestId('add-day-button').click();
  await page.getByTestId('day-name-input-1').fill('Legs');
  await page.getByTestId('exercise-name-input-1-0').fill('Squat');
  await page.getByTestId('exercise-sets-input-1-0').fill('5');
  await page.getByTestId('exercise-reps-input-1-0').fill('8');
  await page.getByTestId('workout-description-input').fill('Two day plan');
  await page.getByTestId('submit-workout-button').click();

  await expect(page.getByText('Beginner Plan - 2 days')).toBeVisible();
});

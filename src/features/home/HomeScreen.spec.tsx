import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import {
  createAvailability,
  deleteAvailability,
  fetchAvailabilityByDate,
  updateAvailabilityStatus,
} from '../availability/availability-api';
import { useAuthStore } from '../auth/auth-store';
import { createWorkout, fetchWorkouts } from '../workouts/workouts-api';
import { HomeScreen } from './HomeScreen';

jest.mock('../availability/availability-api', () => ({
  createAvailability: jest.fn(),
  deleteAvailability: jest.fn(),
  fetchAvailabilityByDate: jest.fn(),
  updateAvailabilityStatus: jest.fn(),
}));

jest.mock('../workouts/workouts-api', () => ({
  createWorkout: jest.fn(),
  fetchWorkouts: jest.fn(),
}));

const mockedCreateAvailability =
  createAvailability as jest.MockedFunction<typeof createAvailability>;
const mockedDeleteAvailability =
  deleteAvailability as jest.MockedFunction<typeof deleteAvailability>;
const mockedFetchAvailabilityByDate =
  fetchAvailabilityByDate as jest.MockedFunction<typeof fetchAvailabilityByDate>;
const mockedCreateWorkout = createWorkout as jest.MockedFunction<typeof createWorkout>;
const mockedFetchWorkouts = fetchWorkouts as jest.MockedFunction<typeof fetchWorkouts>;
const mockedUpdateAvailabilityStatus =
  updateAvailabilityStatus as jest.MockedFunction<typeof updateAvailabilityStatus>;

function changeInput(testId: string, value: string) {
  fireEvent.change(screen.getByTestId(testId), {
    target: {
      value,
    },
  });
}

function renderHomeScreen() {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: {
        retry: false,
      },
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <HomeScreen />
    </QueryClientProvider>,
  );
}

describe('HomeScreen', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useAuthStore.getState().setSession({
      token: 'token-123',
      user: {
        email: 'trainer@adlerclub.tech',
        id: 'trainer-1',
        name: 'Trainer',
        role: 'Trainer',
      },
    });
    mockedCreateAvailability.mockReset();
    mockedDeleteAvailability.mockReset();
    mockedFetchAvailabilityByDate.mockReset();
    mockedCreateWorkout.mockReset();
    mockedFetchWorkouts.mockReset();
    mockedUpdateAvailabilityStatus.mockReset();
    mockedCreateAvailability.mockResolvedValue([]);
    mockedDeleteAvailability.mockResolvedValue(undefined);
    mockedFetchAvailabilityByDate.mockResolvedValue([]);
    mockedFetchWorkouts.mockResolvedValue([]);
    mockedUpdateAvailabilityStatus.mockResolvedValue({
      date: '2025-02-06T00:00:00.000Z',
      endTime: '11:45 AM',
      id: 'slot-1',
      sessionName: 'PT',
      startTime: '11:00 AM',
      status: 'BUSY',
    });
  });

  it('renders the workout-management shell for the next screen', async () => {
    mockedFetchWorkouts.mockResolvedValue([
      {
        days: [
          {
            exercises: [],
            id: 'day-1',
            name: 'Day 1',
          },
        ],
        description: 'Chest focus',
        id: 'workout-1',
        name: 'Starter Plan',
      },
    ]);

    renderHomeScreen();

    expect(screen.getByText('Gym Workout-Management')).toBeTruthy();
    expect(screen.getByText('Workout')).toBeTruthy();
    expect(screen.getByText('Custom Workout Plans')).toBeTruthy();
    expect(screen.getByTestId('add-workout-button')).toBeTruthy();
    expect(screen.getByTestId('active-tab-Workout')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('Starter Plan - 1 day')).toBeTruthy();
    });
  });

  it('opens the side menu with the same navigation links', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('menu-button'));

    expect(screen.getByTestId('side-menu')).toBeTruthy();
    expect(screen.getByTestId('side-menu-item-Workout')).toBeTruthy();
    expect(screen.getByTestId('side-menu-item-Client')).toBeTruthy();
    expect(screen.getByTestId('side-menu-item-Availability')).toBeTruthy();
    expect(screen.getByTestId('side-menu-item-Book Slots')).toBeTruthy();
    expect(screen.getByTestId('logout-button')).toBeTruthy();
  });

  it('closes the side menu from the overlay', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('menu-button'));
    fireEvent.click(screen.getByTestId('side-menu-overlay'));

    expect(screen.queryByTestId('side-menu')).toBeNull();
  });

  it('closes the side menu when a menu item is pressed', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('menu-button'));
    fireEvent.click(screen.getByTestId('side-menu-item-Client'));

    expect(screen.queryByTestId('side-menu')).toBeNull();
    expect(screen.getByTestId('view-client')).toBeTruthy();
    expect(screen.getByTestId('active-tab-Client')).toBeTruthy();
  });

  it('opens the add workout view from the plus button', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));

    expect(screen.getByTestId('add-workout-view')).toBeTruthy();
    expect(screen.getByTestId('workout-name-input')).toBeTruthy();
    expect(screen.getByTestId('day-name-input-0')).toBeTruthy();
    expect(screen.getByTestId('exercise-name-input-0-0')).toBeTruthy();
    expect(screen.getByText('Add Workout Plan')).toBeTruthy();
    expect(screen.getByTestId('active-tab-Workout')).toBeTruthy();
  });

  it('opens the availability screen from the top tabs', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Availability'));

    expect(screen.getByTestId('view-availability')).toBeTruthy();
    expect(screen.getByTestId('active-tab-Availability')).toBeTruthy();
    expect(screen.getByText('Set Availability')).toBeTruthy();
    expect(screen.getByTestId('availability-start-time-input')).toBeTruthy();
  });

  it('opens the book-slots view from the top tabs', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));

    expect(screen.getByTestId('view-book-slots')).toBeTruthy();
    expect(screen.getByTestId('active-tab-Book Slots')).toBeTruthy();
    expect(screen.getByText('Book Client Slots')).toBeTruthy();
    expect(screen.getByText('Available Slots:')).toBeTruthy();
  });

  it('loads slots for the selected book-slots date', async () => {
    mockedFetchAvailabilityByDate.mockResolvedValue([
      {
        date: '2025-02-06T00:00:00.000Z',
        endTime: '11:45 AM',
        id: 'slot-1',
        sessionName: 'PT',
        startTime: '11:00 AM',
        status: 'OPEN',
      },
    ]);

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));

    await waitFor(() => {
      expect(mockedFetchAvailabilityByDate).toHaveBeenCalledWith(
        'token-123',
        '2025-02-06',
      );
    });

    await waitFor(() => {
      expect(screen.getByText('11:00 AM - 11:45 AM')).toBeTruthy();
      expect(screen.getByText('Open')).toBeTruthy();
    });
  });

  it('updates the saved slot status from book-slots', async () => {
    mockedFetchAvailabilityByDate
      .mockResolvedValueOnce([
        {
          date: '2025-02-06T00:00:00.000Z',
          endTime: '11:45 AM',
          id: 'slot-1',
          sessionName: 'PT',
          startTime: '11:00 AM',
          status: 'OPEN',
        },
      ])
      .mockResolvedValueOnce([
        {
          date: '2025-02-06T00:00:00.000Z',
          endTime: '11:45 AM',
          id: 'slot-1',
          sessionName: 'PT',
          startTime: '11:00 AM',
          status: 'BUSY',
        },
      ]);

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));

    await waitFor(() => {
      expect(screen.getByText('Open')).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId('book-slot-status-button-slot-1'));

    await waitFor(() => {
      expect(mockedUpdateAvailabilityStatus).toHaveBeenCalledWith(
        'token-123',
        'slot-1',
        'BUSY',
      );
    });
  });

  it('updates a busy slot back to open from book-slots', async () => {
    mockedFetchAvailabilityByDate.mockResolvedValue([
      {
        date: '2025-02-06T00:00:00.000Z',
        endTime: '11:45 AM',
        id: 'slot-1',
        sessionName: 'PT',
        startTime: '11:00 AM',
        status: 'BUSY',
      },
    ]);

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));

    await waitFor(() => {
      expect(screen.getByText('Busy')).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId('book-slot-status-button-slot-1'));

    await waitFor(() => {
      expect(mockedUpdateAvailabilityStatus).toHaveBeenCalledWith(
        'token-123',
        'slot-1',
        'OPEN',
      );
    });
  });

  it('deletes one slot from book-slots', async () => {
    mockedFetchAvailabilityByDate
      .mockResolvedValueOnce([
        {
          date: '2025-02-06T00:00:00.000Z',
          endTime: '11:45 AM',
          id: 'slot-1',
          sessionName: 'PT',
          startTime: '11:00 AM',
          status: 'OPEN',
        },
      ])
      .mockResolvedValueOnce([]);

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));

    await waitFor(() => {
      expect(screen.getByText('11:00 AM - 11:45 AM')).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId('delete-book-slot-button-slot-1'));

    await waitFor(() => {
      expect(mockedDeleteAvailability).toHaveBeenCalledWith('token-123', 'slot-1');
    });
  });

  it('loads slots again when another book-slots date is selected', async () => {
    mockedFetchAvailabilityByDate.mockImplementation(async (_token, date) => {
      if (date === '2025-02-13') {
        return [
          {
            date: '2025-02-13T00:00:00.000Z',
            endTime: '05:30 PM',
            id: 'slot-2',
            sessionName: 'PT',
            startTime: '05:00 PM',
            status: 'OPEN',
          },
        ];
      }

      return [];
    });

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));
    fireEvent.click(screen.getByTestId('book-slots-date-cell-2025-02-13'));

    await waitFor(() => {
      expect(mockedFetchAvailabilityByDate).toHaveBeenCalledWith(
        'token-123',
        '2025-02-13',
      );
    });
  });

  it('navigates book-slots calendar months from the header arrows', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));
    expect(screen.getByText('February 2025')).toBeTruthy();

    fireEvent.click(screen.getByTestId('book-slots-prev-month-button'));
    expect(screen.getByText('January 2025')).toBeTruthy();

    fireEvent.click(screen.getByTestId('book-slots-next-month-button'));
    expect(screen.getByText('February 2025')).toBeTruthy();
  });

  it('shows a status-update error on book-slots failure', async () => {
    mockedFetchAvailabilityByDate.mockResolvedValue([
      {
        date: '2025-02-06T00:00:00.000Z',
        endTime: '11:45 AM',
        id: 'slot-1',
        sessionName: 'PT',
        startTime: '11:00 AM',
        status: 'OPEN',
      },
    ]);
    mockedUpdateAvailabilityStatus.mockRejectedValue(new Error('status failed'));

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));

    await waitFor(() => {
      expect(screen.getByText('Open')).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId('book-slot-status-button-slot-1'));

    await waitFor(() => {
      expect(screen.getByTestId('book-slots-error')).toBeTruthy();
      expect(screen.getByText('Unable to update availability.')).toBeTruthy();
    });
  });

  it('shows a delete error on book-slots failure', async () => {
    mockedFetchAvailabilityByDate.mockResolvedValue([
      {
        date: '2025-02-06T00:00:00.000Z',
        endTime: '11:45 AM',
        id: 'slot-1',
        sessionName: 'PT',
        startTime: '11:00 AM',
        status: 'OPEN',
      },
    ]);
    mockedDeleteAvailability.mockRejectedValue(new Error('delete failed'));

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));

    await waitFor(() => {
      expect(screen.getByText('11:00 AM - 11:45 AM')).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId('delete-book-slot-button-slot-1'));

    await waitFor(() => {
      expect(screen.getByTestId('book-slots-error')).toBeTruthy();
      expect(screen.getByText('Unable to delete availability.')).toBeTruthy();
    });
  });

  it('shows the query load error on book-slots when fetching fails', async () => {
    mockedFetchAvailabilityByDate.mockRejectedValue(new Error('load failed'));

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Book Slots'));

    await waitFor(() => {
      expect(screen.getByTestId('book-slots-error')).toBeTruthy();
      expect(screen.getByText('Unable to load availability.')).toBeTruthy();
    });
  });

  it('shows a validation error when required availability fields are missing', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Availability'));
    fireEvent.click(screen.getByTestId('create-availability-button'));

    expect(screen.getByTestId('availability-form-error')).toBeTruthy();
    expect(mockedCreateAvailability).not.toHaveBeenCalled();
  });

  it('creates a single-date availability slot', async () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Availability'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-06'));
    changeInput('availability-start-time-input', '11:30 AM');
    changeInput('availability-end-time-input', '11:45 AM');
    changeInput('availability-session-name-input', 'PT');
    fireEvent.click(screen.getByTestId('create-availability-button'));

    await waitFor(() => {
      expect(mockedCreateAvailability).toHaveBeenCalledWith('token-123', {
        dates: ['2025-02-06'],
        endTime: '11:45 AM',
        sessionName: 'PT',
        startTime: '11:30 AM',
      });
    });

    await waitFor(() => {
      expect((screen.getByTestId('availability-start-time-input') as HTMLInputElement).value).toBe(
        '',
      );
    });
  });

  it('creates a repeated availability slot across multiple dates', async () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Availability'));
    fireEvent.click(screen.getByTestId('availability-repeat-toggle'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-06'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-13'));
    changeInput('availability-start-time-input', '11:30 AM');
    changeInput('availability-end-time-input', '11:45 AM');
    changeInput('availability-session-name-input', 'PT');
    fireEvent.click(screen.getByTestId('create-availability-button'));

    await waitFor(() => {
      expect(mockedCreateAvailability).toHaveBeenCalledWith('token-123', {
        dates: ['2025-02-06', '2025-02-13'],
        endTime: '11:45 AM',
        sessionName: 'PT',
        startTime: '11:30 AM',
      });
    });
  });

  it('deselects a repeated date when clicked again', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Availability'));
    fireEvent.click(screen.getByTestId('availability-repeat-toggle'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-06'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-13'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-13'));
    changeInput('availability-start-time-input', '11:30 AM');
    changeInput('availability-end-time-input', '11:45 AM');
    changeInput('availability-session-name-input', 'PT');
    fireEvent.click(screen.getByTestId('create-availability-button'));

    return waitFor(() => {
      expect(mockedCreateAvailability).toHaveBeenCalledWith('token-123', {
        dates: ['2025-02-06'],
        endTime: '11:45 AM',
        sessionName: 'PT',
        startTime: '11:30 AM',
      });
    });
  });

  it('collapses repeated date selection back to one date when repeat is turned off', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Availability'));
    fireEvent.click(screen.getByTestId('availability-repeat-toggle'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-06'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-13'));
    fireEvent.click(screen.getByTestId('availability-repeat-toggle'));

    expect(screen.getByText('06 February 2025')).toBeTruthy();
    expect(screen.queryAllByText('13').length).toBeGreaterThan(0);
  });

  it('navigates availability calendar months from the header arrows', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Availability'));
    expect(screen.getByText('February 2025')).toBeTruthy();

    fireEvent.click(screen.getByTestId('availability-prev-month-button'));
    expect(screen.getByText('January 2025')).toBeTruthy();

    fireEvent.click(screen.getByTestId('availability-next-month-button'));
    expect(screen.getByText('February 2025')).toBeTruthy();
  });

  it('shows an availability save error when the request fails', async () => {
    mockedCreateAvailability.mockRejectedValue(new Error('save failed'));

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('tab-Availability'));
    fireEvent.click(screen.getByTestId('availability-date-cell-2025-02-06'));
    changeInput('availability-start-time-input', '11:30 AM');
    changeInput('availability-end-time-input', '11:45 AM');
    changeInput('availability-session-name-input', 'PT');
    fireEvent.click(screen.getByTestId('create-availability-button'));

    await waitFor(() => {
      expect(screen.getByTestId('availability-form-error')).toBeTruthy();
    });
  });

  it('submits the default workout with empty fields', async () => {
    mockedCreateWorkout.mockResolvedValue({
      days: [
        {
          exercises: [
            {
              id: 'exercise-1',
              name: '',
              reps: 0,
              sets: 0,
            },
          ],
          id: 'day-1',
          name: '',
        },
      ],
      description: '',
      id: 'workout-1',
      name: '',
    });

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    fireEvent.click(screen.getByTestId('submit-workout-button'));

    await waitFor(() => {
      expect(mockedCreateWorkout).toHaveBeenCalledWith('token-123', {
        days: [
          {
            exercises: [
              {
                name: '',
                reps: 0,
                sets: 0,
              },
            ],
            name: '',
          },
        ],
        description: '',
        name: '',
      });
    });
  });

  it('stores invalid numeric exercise inputs as zero instead of blocking submit', async () => {
    mockedCreateWorkout.mockResolvedValue({
      days: [],
      description: '',
      id: 'workout-1',
      name: '',
    });

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    changeInput('exercise-sets-input-0-0', 'abc');
    changeInput('exercise-reps-input-0-0', '1.5');
    fireEvent.click(screen.getByTestId('submit-workout-button'));

    await waitFor(() => {
      expect(mockedCreateWorkout).toHaveBeenCalledWith('token-123', {
        days: [
          {
            exercises: [
              {
                name: '',
                reps: 0,
                sets: 0,
              },
            ],
            name: '',
          },
        ],
        description: '',
        name: '',
      });
    });
  });

  it('adds an exercise row only to the selected day', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    fireEvent.click(screen.getByTestId('add-day-button'));
    fireEvent.click(screen.getByTestId('select-day-button-0'));
    fireEvent.click(screen.getByTestId('add-exercise-button-0'));

    expect(screen.getByTestId('exercise-name-input-0-1')).toBeTruthy();
    expect(screen.queryByTestId('exercise-name-input-1-1')).toBeNull();
  });

  it('selects the new day when adding a day', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    fireEvent.click(screen.getByTestId('add-day-button'));

    expect(screen.getByTestId('select-day-button-1')).toBeTruthy();
    expect(screen.getByTestId('exercise-name-input-1-0')).toBeTruthy();
    expect(screen.queryByTestId('exercise-name-input-0-0')).toBeNull();
  });

  it('deletes a selected day and returns to the previous day', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    fireEvent.click(screen.getByTestId('add-day-button'));
    fireEvent.click(screen.getByTestId('delete-day-button-1'));

    expect(screen.queryByTestId('day-name-input-1')).toBeNull();
    expect(screen.getByTestId('exercise-name-input-0-0')).toBeTruthy();
  });

  it('keeps the same logical day selected when deleting an earlier day', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    fireEvent.click(screen.getByTestId('add-day-button'));
    changeInput('day-name-input-1', 'Back');
    fireEvent.click(screen.getByTestId('add-day-button'));
    changeInput('day-name-input-2', 'Legs');
    changeInput('exercise-name-input-2-0', 'Squat');
    changeInput('exercise-sets-input-2-0', '5');
    changeInput('exercise-reps-input-2-0', '8');
    fireEvent.click(screen.getByTestId('delete-day-button-0'));

    expect(screen.queryByTestId('day-name-input-2')).toBeNull();
    expect(screen.getByTestId('exercise-name-input-1-0')).toBeTruthy();
    expect((screen.getByTestId('day-name-input-1') as HTMLInputElement).value).toBe(
      'Legs',
    );
  });

  it('keeps the current selected day when deleting a later day', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    changeInput('day-name-input-0', 'Chest');
    fireEvent.click(screen.getByTestId('add-day-button'));
    changeInput('day-name-input-1', 'Back');
    fireEvent.click(screen.getByTestId('select-day-button-0'));
    fireEvent.click(screen.getByTestId('delete-day-button-1'));

    expect(screen.getByTestId('exercise-name-input-0-0')).toBeTruthy();
    expect((screen.getByTestId('day-name-input-0') as HTMLInputElement).value).toBe(
      'Chest',
    );
    expect(screen.queryByTestId('day-name-input-1')).toBeNull();
  });

  it('resets the only day instead of removing it completely', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    changeInput('day-name-input-0', 'Chest');
    fireEvent.click(screen.getByTestId('delete-day-button-0'));

    expect(screen.getByTestId('day-name-input-0')).toBeTruthy();
    expect((screen.getByTestId('day-name-input-0') as HTMLInputElement).value).toBe('');
  });

  it('deletes an exercise from the selected day', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    fireEvent.click(screen.getByTestId('add-exercise-button-0'));
    fireEvent.click(screen.getByTestId('delete-exercise-button-0-1'));

    expect(screen.queryByTestId('exercise-name-input-0-1')).toBeNull();
    expect(screen.getByTestId('exercise-name-input-0-0')).toBeTruthy();
  });

  it('removes an exercise while keeping other days intact', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    fireEvent.click(screen.getByTestId('add-exercise-button-0'));
    fireEvent.click(screen.getByTestId('add-day-button'));
    changeInput('day-name-input-1', 'Legs');
    fireEvent.click(screen.getByTestId('select-day-button-0'));
    fireEvent.click(screen.getByTestId('delete-exercise-button-0-1'));
    fireEvent.click(screen.getByTestId('select-day-button-1'));

    expect(screen.getByTestId('exercise-name-input-1-0')).toBeTruthy();
    expect(screen.queryByTestId('exercise-name-input-0-1')).toBeNull();
  });

  it('resets the only exercise instead of removing it completely', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    changeInput('exercise-name-input-0-0', 'Bench Press');
    fireEvent.click(screen.getByTestId('delete-exercise-button-0-0'));

    expect(screen.getByTestId('exercise-name-input-0-0')).toBeTruthy();
    expect((screen.getByTestId('exercise-name-input-0-0') as HTMLInputElement).value).toBe('');
  });

  it('creates a workout, adds extra rows, and returns to the list', async () => {
    mockedFetchWorkouts
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          days: [
            {
              exercises: [
                {
                  id: 'exercise-1',
                  name: 'Bench Press',
                  reps: 10,
                  sets: 4,
                },
                {
                  id: 'exercise-2',
                  name: 'Rows',
                  reps: 12,
                  sets: 3,
                },
              ],
              id: 'day-1',
              name: 'Chest',
            },
            {
              exercises: [
                {
                  id: 'exercise-3',
                  name: 'Squat',
                  reps: 8,
                  sets: 5,
                },
              ],
              id: 'day-2',
              name: 'Legs',
            },
          ],
          description: 'Full plan',
          id: 'workout-1',
          name: 'Beginner Plan',
        },
      ]);
    mockedCreateWorkout.mockResolvedValue({
      days: [],
      description: 'Full plan',
      id: 'workout-1',
      name: 'Beginner Plan',
    });

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    changeInput('workout-name-input', 'Beginner Plan');
    changeInput('day-name-input-0', 'Chest');
    changeInput('exercise-name-input-0-0', 'Bench Press');
    changeInput('exercise-sets-input-0-0', '4');
    changeInput('exercise-reps-input-0-0', '10');
    fireEvent.click(screen.getByTestId('add-exercise-button-0'));
    changeInput('exercise-name-input-0-1', 'Rows');
    changeInput('exercise-sets-input-0-1', '3');
    changeInput('exercise-reps-input-0-1', '12');
    fireEvent.click(screen.getByTestId('add-day-button'));
    changeInput('day-name-input-1', 'Legs');
    changeInput('exercise-name-input-1-0', 'Squat');
    changeInput('exercise-sets-input-1-0', '5');
    changeInput('exercise-reps-input-1-0', '8');
    changeInput('workout-description-input', 'Full plan');
    fireEvent.click(screen.getByTestId('submit-workout-button'));

    await waitFor(() => {
      expect(mockedCreateWorkout).toHaveBeenCalledWith('token-123', {
        days: [
          {
            exercises: [
              {
                name: 'Bench Press',
                reps: 10,
                sets: 4,
              },
              {
                name: 'Rows',
                reps: 12,
                sets: 3,
              },
            ],
            name: 'Chest',
          },
          {
            exercises: [
              {
                name: 'Squat',
                reps: 8,
                sets: 5,
              },
            ],
            name: 'Legs',
          },
        ],
        description: 'Full plan',
        name: 'Beginner Plan',
      });
    });

    await waitFor(() => {
      expect(screen.getByText('Beginner Plan - 2 days')).toBeTruthy();
    });
  });

  it('shows a save error when the workout request fails', async () => {
    mockedCreateWorkout.mockRejectedValue(new Error('save failed'));

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    changeInput('workout-name-input', 'Beginner Plan');
    changeInput('day-name-input-0', 'Chest');
    changeInput('exercise-name-input-0-0', 'Bench Press');
    changeInput('exercise-sets-input-0-0', '4');
    changeInput('exercise-reps-input-0-0', '10');
    fireEvent.click(screen.getByTestId('submit-workout-button'));

    await waitFor(() => {
      expect(screen.getByTestId('workout-form-error')).toBeTruthy();
      expect(screen.getByText('Unable to save workout.')).toBeTruthy();
    });
  });

  it('returns from add workout to the workout list from the header back button', () => {
    renderHomeScreen();

    fireEvent.click(screen.getByTestId('add-workout-button'));
    fireEvent.click(screen.getByTestId('header-back-button'));

    expect(screen.getByText('Custom Workout Plans')).toBeTruthy();
    expect(screen.queryByTestId('add-workout-view')).toBeNull();
  });

  it('shows a query error when workout loading fails', async () => {
    mockedFetchWorkouts.mockRejectedValue(new Error('load failed'));

    renderHomeScreen();

    await waitFor(() => {
      expect(screen.getByText('Unable to load workouts.')).toBeTruthy();
    });
  });

  it('logs out from the side menu', () => {
    const clearSession = jest.spyOn(useAuthStore.getState(), 'clearSession');

    renderHomeScreen();

    fireEvent.click(screen.getByTestId('menu-button'));
    fireEvent.click(screen.getByTestId('logout-button'));

    expect(clearSession).toHaveBeenCalledTimes(1);
  });
});

import {
  createAvailability,
  deleteAvailability,
  fetchAvailabilityByDate,
  updateAvailabilityStatus,
} from './availability-api';

describe('availability-api', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('creates availability slots for the authenticated trainer', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      json: async () => ({
        slots: [
          {
            date: '2026-03-25T00:00:00.000Z',
            endTime: '11:45 AM',
            id: 'slot-1',
            sessionName: 'PT',
            startTime: '11:30 AM',
            status: 'OPEN',
          },
        ],
      }),
      ok: true,
    });

    await expect(
      createAvailability('token-123', {
        dates: ['2026-03-25'],
        endTime: '11:45 AM',
        sessionName: 'PT',
        startTime: '11:30 AM',
      }),
    ).resolves.toEqual([
      {
        date: '2026-03-25T00:00:00.000Z',
        endTime: '11:45 AM',
        id: 'slot-1',
        sessionName: 'PT',
        startTime: '11:30 AM',
        status: 'OPEN',
      },
    ]);

    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3000/availability', {
      body: JSON.stringify({
        dates: ['2026-03-25'],
        endTime: '11:45 AM',
        sessionName: 'PT',
        startTime: '11:30 AM',
      }),
      headers: {
        Authorization: 'Bearer token-123',
        'Content-Type': 'application/json',
      },
      method: 'POST',
    });
  });

  it('throws when availability saving fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });

    await expect(
      createAvailability('token-123', {
        dates: ['2026-03-25'],
        endTime: '11:45 AM',
        sessionName: 'PT',
        startTime: '11:30 AM',
      }),
    ).rejects.toThrow('Unable to save availability.');
  });

  it('loads availability slots for one date', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      json: async () => ({
        slots: [
          {
            date: '2026-03-25T00:00:00.000Z',
            endTime: '11:45 AM',
            id: 'slot-1',
            sessionName: 'PT',
            startTime: '11:30 AM',
            status: 'OPEN',
          },
        ],
      }),
      ok: true,
    });

    await expect(
      fetchAvailabilityByDate('token-123', '2026-03-25'),
    ).resolves.toEqual([
      {
        date: '2026-03-25T00:00:00.000Z',
        endTime: '11:45 AM',
        id: 'slot-1',
        sessionName: 'PT',
        startTime: '11:30 AM',
        status: 'OPEN',
      },
    ]);

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3000/availability?date=2026-03-25',
      {
        headers: {
          Authorization: 'Bearer token-123',
        },
        method: 'GET',
      },
    );
  });

  it('throws when availability loading fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });

    await expect(
      fetchAvailabilityByDate('token-123', '2026-03-25'),
    ).rejects.toThrow('Unable to load availability.');
  });

  it('updates the status of one availability slot', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      json: async () => ({
        slot: {
          date: '2026-03-25T00:00:00.000Z',
          endTime: '11:45 AM',
          id: 'slot-1',
          sessionName: 'PT',
          startTime: '11:30 AM',
          status: 'BUSY',
        },
      }),
      ok: true,
    });

    await expect(
      updateAvailabilityStatus('token-123', 'slot-1', 'BUSY'),
    ).resolves.toEqual({
      date: '2026-03-25T00:00:00.000Z',
      endTime: '11:45 AM',
      id: 'slot-1',
      sessionName: 'PT',
      startTime: '11:30 AM',
      status: 'BUSY',
    });

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3000/availability/slot-1/status',
      {
        body: JSON.stringify({ status: 'BUSY' }),
        headers: {
          Authorization: 'Bearer token-123',
          'Content-Type': 'application/json',
        },
        method: 'PATCH',
      },
    );
  });

  it('throws when status update fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });

    await expect(
      updateAvailabilityStatus('token-123', 'slot-1', 'BUSY'),
    ).rejects.toThrow('Unable to update availability.');
  });

  it('deletes one availability slot', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
    });

    await expect(deleteAvailability('token-123', 'slot-1')).resolves.toBeUndefined();

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3000/availability/slot-1',
      {
        headers: {
          Authorization: 'Bearer token-123',
        },
        method: 'DELETE',
      },
    );
  });

  it('throws when availability deletion fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });

    await expect(deleteAvailability('token-123', 'slot-1')).rejects.toThrow(
      'Unable to delete availability.',
    );
  });
});

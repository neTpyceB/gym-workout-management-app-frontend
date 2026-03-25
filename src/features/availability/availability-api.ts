import { env } from '../../shared/config/env';

export type CreateAvailabilityInput = {
  dates: string[];
  endTime: string;
  sessionName: string;
  startTime: string;
};

export type AvailabilitySlot = {
  date: string;
  endTime: string;
  id: string;
  sessionName: string;
  startTime: string;
  status: 'OPEN' | 'BUSY';
};

type CreateAvailabilityResponse = {
  slots: AvailabilitySlot[];
};

type ListAvailabilityResponse = {
  slots: AvailabilitySlot[];
};

type UpdateAvailabilityStatusResponse = {
  slot: AvailabilitySlot;
};

export async function createAvailability(
  token: string,
  availability: CreateAvailabilityInput,
): Promise<AvailabilitySlot[]> {
  const response = await fetch(`${env.apiBaseUrl}/availability`, {
    body: JSON.stringify(availability),
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error('Unable to save availability.');
  }

  const body = (await response.json()) as CreateAvailabilityResponse;
  return body.slots;
}

export async function fetchAvailabilityByDate(
  token: string,
  date: string,
): Promise<AvailabilitySlot[]> {
  const response = await fetch(`${env.apiBaseUrl}/availability?date=${date}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Unable to load availability.');
  }

  const body = (await response.json()) as ListAvailabilityResponse;
  return body.slots;
}

export async function updateAvailabilityStatus(
  token: string,
  slotId: string,
  status: AvailabilitySlot['status'],
): Promise<AvailabilitySlot> {
  const response = await fetch(`${env.apiBaseUrl}/availability/${slotId}/status`, {
    body: JSON.stringify({ status }),
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    method: 'PATCH',
  });

  if (!response.ok) {
    throw new Error('Unable to update availability.');
  }

  const body = (await response.json()) as UpdateAvailabilityStatusResponse;
  return body.slot;
}

export async function deleteAvailability(
  token: string,
  slotId: string,
): Promise<void> {
  const response = await fetch(`${env.apiBaseUrl}/availability/${slotId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Unable to delete availability.');
  }
}

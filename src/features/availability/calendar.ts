export type AvailabilityCalendarCell = {
  date: string | null;
  dayLabel: string;
};

const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export function getAvailabilityWeekdays() {
  return [...weekdays];
}

export function toAvailabilityIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function fromAvailabilityIsoDate(date: string) {
  return new Date(`${date}T12:00:00`);
}

export function formatAvailabilityDate(date: string | null) {
  if (!date) {
    return '';
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(fromAvailabilityIsoDate(date));
}

export function formatAvailabilityMonth(viewDate: Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(viewDate);
}

export function shiftAvailabilityMonth(viewDate: Date, direction: -1 | 1) {
  return new Date(viewDate.getFullYear(), viewDate.getMonth() + direction, 1);
}

export function buildAvailabilityCalendar(viewDate: Date): AvailabilityCalendarCell[] {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: AvailabilityCalendarCell[] = [];

  for (let index = 0; index < firstDay; index += 1) {
    cells.push({
      date: null,
      dayLabel: '',
    });
  }

  for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
    cells.push({
      date: toAvailabilityIsoDate(new Date(year, month, dayNumber)),
      dayLabel: String(dayNumber),
    });
  }

  return cells;
}

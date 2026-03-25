import {
  buildAvailabilityCalendar,
  formatAvailabilityDate,
  formatAvailabilityMonth,
  fromAvailabilityIsoDate,
  getAvailabilityWeekdays,
  shiftAvailabilityMonth,
  toAvailabilityIsoDate,
} from './calendar';

describe('availability calendar helpers', () => {
  it('returns the weekday labels', () => {
    expect(getAvailabilityWeekdays()).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S']);
  });

  it('formats and parses availability iso dates', () => {
    const date = new Date(2026, 2, 25);
    const isoDate = toAvailabilityIsoDate(date);

    expect(isoDate).toBe('2026-03-25');
    expect(toAvailabilityIsoDate(fromAvailabilityIsoDate(isoDate))).toBe(isoDate);
  });

  it('formats the displayed date and month labels', () => {
    expect(formatAvailabilityDate('2026-03-25')).toBe('25 March 2026');
    expect(formatAvailabilityDate(null)).toBe('');
    expect(formatAvailabilityMonth(new Date(2026, 1, 1))).toBe('February 2026');
  });

  it('shifts months in both directions', () => {
    const currentMonth = new Date(2026, 2, 1);

    expect(shiftAvailabilityMonth(currentMonth, -1)).toEqual(new Date(2026, 1, 1));
    expect(shiftAvailabilityMonth(currentMonth, 1)).toEqual(new Date(2026, 3, 1));
  });

  it('builds the month calendar cells with empty leading slots', () => {
    expect(buildAvailabilityCalendar(new Date(2025, 1, 1)).slice(0, 8)).toEqual([
      { date: null, dayLabel: '' },
      { date: null, dayLabel: '' },
      { date: null, dayLabel: '' },
      { date: null, dayLabel: '' },
      { date: null, dayLabel: '' },
      { date: null, dayLabel: '' },
      { date: '2025-02-01', dayLabel: '1' },
      { date: '2025-02-02', dayLabel: '2' },
    ]);
  });
});

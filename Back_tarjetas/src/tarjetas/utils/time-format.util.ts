function padTimeUnit(value: number): string {
  return String(value).padStart(2, '0');
}

export function normalizeFlexibleTime(value: string): string | null {
  const normalizedValue = value.trim().replace(/\s+/g, ' ');

  if (!normalizedValue) {
    return null;
  }

  const match = normalizedValue.match(
    /^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*([AaPp][Mm])?$/,
  );

  if (!match) {
    return null;
  }

  const [, rawHours, rawMinutes = '00', rawSeconds = '00', period] = match;
  const hours = Number(rawHours);
  const minutes = Number(rawMinutes);
  const seconds = Number(rawSeconds);

  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    Number.isNaN(seconds) ||
    minutes > 59 ||
    seconds > 59
  ) {
    return null;
  }

  if (period) {
    if (hours < 1 || hours > 12) {
      return null;
    }

    const normalizedHours =
      period.toUpperCase() === 'PM'
        ? hours === 12
          ? 12
          : hours + 12
        : hours === 12
          ? 0
          : hours;

    return [
      padTimeUnit(normalizedHours),
      padTimeUnit(minutes),
      padTimeUnit(seconds),
    ].join(':');
  }

  if (hours > 23) {
    return null;
  }

  return [padTimeUnit(hours), padTimeUnit(minutes), padTimeUnit(seconds)].join(
    ':',
  );
}

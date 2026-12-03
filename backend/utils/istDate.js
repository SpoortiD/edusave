const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Returns YYYY-MM-DD string in Asia/Kolkata timezone for a given Date.
 */
function getISTDateKey(dateInput = new Date()) {
  const date = new Date(dateInput);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const map = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  return `${map.year}-${map.month}-${map.day}`;
}

/**
 * Returns { year, month (1-12), day } in Asia/Kolkata timezone.
 */
function getISTParts(dateInput = new Date()) {
  const key = getISTDateKey(dateInput);
  const [year, month, day] = key.split('-').map(Number);
  return { year, month, day };
}

/**
 * Returns start and end Date (UTC instants) for an IST calendar day offset (0 = today, 1 = tomorrow).
 */
function getISTDayBounds(dayOffset = 0) {
  const nowKey = getISTDateKey(new Date());
  const [y, m, d] = nowKey.split('-').map(Number);
  // IST is UTC+05:30; start of day in UTC is (00:00 IST - 5h30m)
  const startUtcMs = Date.UTC(y, m - 1, d + dayOffset, 0, 0, 0, 0) - 330 * 60 * 1000;
  const endUtcMs = startUtcMs + 24 * 60 * 60 * 1000 - 1;
  return {
    start: new Date(startUtcMs),
    end: new Date(endUtcMs),
    dateKey: getISTDateKey(new Date(startUtcMs + 330 * 60 * 1000)),
  };
}

/**
 * Returns start and end Date (UTC instants) for an IST year & 1-based month.
 */
function getISTMonthBounds(year, month1To12) {
  const startUtcMs = Date.UTC(year, month1To12 - 1, 1, 0, 0, 0, 0) - 330 * 60 * 1000;
  const endUtcMs = Date.UTC(year, month1To12, 1, 0, 0, 0, 0) - 330 * 60 * 1000 - 1;
  return { start: new Date(startUtcMs), end: new Date(endUtcMs) };
}

module.exports = {
  IST_TIMEZONE,
  getISTDateKey,
  getISTParts,
  getISTDayBounds,
  getISTMonthBounds,
};

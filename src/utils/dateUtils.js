// Utilities for date manipulation and formatting

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isToday(dateStr) {
  return dateStr === getTodayDateString();
}

export function addDays(dateStr, offsetDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetDate = new Date(y, m - 1, d);
  const todayStr = getTodayDateString();
  const yesterdayStr = addDays(todayStr, -1);
  const tomorrowStr = addDays(todayStr, 1);

  const weekday = targetDate.toLocaleDateString('en-US', { weekday: 'short' });
  const month = targetDate.toLocaleDateString('en-US', { month: 'short' });
  const dayNum = targetDate.getDate();
  const year = targetDate.getFullYear();

  if (dateStr === todayStr) {
    return `Today • ${weekday}, ${month} ${dayNum}`;
  } else if (dateStr === yesterdayStr) {
    return `Yesterday • ${weekday}, ${month} ${dayNum}`;
  } else if (dateStr === tomorrowStr) {
    return `Tomorrow • ${weekday}, ${month} ${dayNum}`;
  }

  return `${weekday}, ${month} ${dayNum}, ${year}`;
}

export function getPastDates(count = 7, endDateStr = getTodayDateString()) {
  const dates = [];
  for (let i = count - 1; i >= 0; i--) {
    dates.push(addDays(endDateStr, -i));
  }
  return dates;
}

export function getDaysInMonth(year, monthIndex) {
  const date = new Date(year, monthIndex, 1);
  const days = [];
  while (date.getMonth() === monthIndex) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    days.push(`${y}-${m}-${d}`);
    date.setDate(date.getDate() + 1);
  }
  return days;
}

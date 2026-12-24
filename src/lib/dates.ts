import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function isSameDay(a: Date | number, b: Date | number) {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

/** The seven days, Monday to Sunday, of the week that contains `date`. */
export function getWeekDays(date: Date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return Array.from(
    { length: 7 },
    (_, i) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday + i)
  );
}

export function formatDay(date: Date | number) {
  const value = new Date(date);
  const weekday = value.toLocaleDateString(undefined, { weekday: 'long' });
  return `${weekday}, ${value.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}`;
}

/** The current time, refreshed every minute so "today" stays right past midnight. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  return now;
}

export function formatTime(date: Date | number) {
  return new Date(date).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** "24 Dec" */
export function formatShortDay(date: Date | number) {
  return new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** The same time of day, `days` days earlier. */
export function getDaysAgo(now: Date, days: number) {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  return date;
}

/** "Today", "Yesterday" or "24 Dec" */
export function formatRecentDay(date: Date | number, now: Date) {
  if (isSameDay(date, now)) return 'Today';
  return isSameDay(date, getDaysAgo(now, 1)) ? 'Yesterday' : formatShortDay(date);
}

/** "Today, 24 Dec", "Yesterday, 23 Dec" or "22 Dec" */
export function formatDayLabel(date: Date | number, now: Date) {
  const recent = formatRecentDay(date, now);
  const day = formatShortDay(date);
  return recent === day ? day : `${recent}, ${day}`;
}

/** When to log something for `day`: now if that's today, else the same time on that day. */
export function getLogTime(day: number) {
  const now = new Date();
  if (isSameDay(day, now)) return now.getTime();
  const date = new Date(day);
  date.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
  return date.getTime();
}

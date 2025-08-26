import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

export const DAYS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'] as const;
export type DayName = typeof DAYS[number];

export const DAY_TO_INDEX: Record<DayName, number> = {
  'Lunes': 1,
  'Martes': 2,
  'Miércoles': 3,
  'Jueves': 4,
  'Viernes': 5,
  'Sábado': 6,
  'Domingo': 7,
};

export function nextDateForWeekday(targetDay: DayName, targetHour = 20, targetMinute = 0) {
  const now = new Date();
  const dayIdx = DAY_TO_INDEX[targetDay];
  // In JS, getDay: 0 Sunday..6 Saturday; we map our 1..7
  const jsToday = now.getDay(); // 0-6
  const ourToday = jsToday === 0 ? 7 : jsToday; // 1..7
  let diff = dayIdx - ourToday;
  if (diff < 0 || (diff === 0 && (now.getHours() > targetHour || (now.getHours() === targetHour && now.getMinutes() >= targetMinute)))) {
    diff += 7;
  }
  const next = new Date(now);
  next.setDate(now.getDate() + diff);
  next.setHours(targetHour, targetMinute, 0, 0);
  return next;
}

export function msUntil(date: Date) {
  return Math.max(0, date.getTime() - Date.now());
}

export function formatDuration(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

export async function scheduleWeeklyReminder(weekdayIndex: number) {
  if (!Device.isDevice) return;
  await Notifications.requestPermissionsAsync();
  const trigger = { weekday: weekdayIndex, hour: 19, minute: 0, repeats: true } as any;
  return Notifications.scheduleNotificationAsync({
    content: { title: 'SoftWait', body: '¡Hoy es tu día de cita! Confirma tu asistencia.' },
    trigger,
  });
}

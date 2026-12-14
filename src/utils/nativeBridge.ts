import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativeMobile(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function triggerHaptic(
  enabled: boolean,
  strength: 'light' | 'medium' = 'light'
): Promise<void> {
  if (!enabled) return;
  try {
    if (isNativeMobile()) {
      await Haptics.impact({
        style: strength === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light,
      });
      return;
    }
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(strength === 'medium' ? 18 : 10);
    }
  } catch {
    // Haptics optional
  }
}

export async function syncStatusBarTheme(
  backgroundColor: string,
  isDark: boolean
): Promise<void> {
  try {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', backgroundColor);
    }
    if (isNativeMobile()) {
      await StatusBar.setBackgroundColor({ color: backgroundColor });
      await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
    }
  } catch {
    // Ignore when unavailable
  }
}

function memoIdToNotificationId(memoId: string): number {
  let hash = 0;
  for (let i = 0; i < memoId.length; i += 1) {
    hash = (hash * 31 + memoId.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2147483000 || 1;
}

export async function requestReminderPermission(): Promise<boolean> {
  try {
    if (isNativeMobile()) {
      const res = await LocalNotifications.requestPermissions();
      return res.display === 'granted';
    }
    if (typeof Notification !== 'undefined') {
      if (Notification.permission === 'granted') return true;
      if (Notification.permission === 'denied') return false;
      const perm = await Notification.requestPermission();
      return perm === 'granted';
    }
  } catch {
    return false;
  }
  return false;
}

export async function scheduleNativeReminder(
  memoId: string,
  title: string,
  body: string,
  reminderIso: string
): Promise<void> {
  const targetTime = new Date(reminderIso);
  if (Number.isNaN(targetTime.getTime()) || targetTime.getTime() <= Date.now()) {
    return;
  }
  try {
    if (isNativeMobile()) {
      const granted = await requestReminderPermission();
      if (!granted) return;
      const id = memoIdToNotificationId(memoId);
      await LocalNotifications.cancel({ notifications: [{ id }] });
      await LocalNotifications.schedule({
        notifications: [
          {
            id,
            title: `🍡 团子提醒：${title || '小备忘'}`,
            body: body.slice(0, 80) || '别忘了看看这条可爱的备忘录哦~',
            schedule: { at: targetTime },
          },
        ],
      });
    }
  } catch {
    // Browser mode uses in-app reminder watcher
  }
}

export async function cancelNativeReminder(memoId: string): Promise<void> {
  try {
    if (isNativeMobile()) {
      const id = memoIdToNotificationId(memoId);
      await LocalNotifications.cancel({ notifications: [{ id }] });
    }
  } catch {
    // Ignore
  }
}

/* Typed access to the shared KidMindPath profile (public/shared/kmp.js).
 *
 * Null-safe throughout. This app is also served from
 * hifistereo.github.io/Paint/, a different origin where window.KMP does not
 * exist, and it must keep working exactly as it did before the hub. */

export interface KmpChild {
  id: string;
  name: string;
  ageYears: number | null;
  avatar: string;
  guest: boolean;
}

interface KmpApi {
  activeChild(): KmpChild;
  prefs(): { sound: boolean; reducedMotion: boolean };
  homeBar(opts: { appId?: string; title?: string; home?: string; onLeave?: () => void }): unknown;
}

const api = (): KmpApi | null => {
  try {
    const k = (window as unknown as { KMP?: KmpApi }).KMP;
    return k && typeof k.activeChild === 'function' ? k : null;
  } catch {
    return null;
  }
};

/** The id of the child playing, or null when there is no hub. */
export function childId(): string | null {
  try {
    const child = api()?.activeChild();
    return child?.id ?? null;
  } catch {
    return null;
  }
}

export function prefs(): { sound: boolean; reducedMotion: boolean } | null {
  try { return api()?.prefs() ?? null; } catch { return null; }
}

export function homeBar(): void {
  try {
    api()?.homeBar({ appId: 'Paint', title: 'Little Fingers Paint' });
  } catch {
    // The bar is chrome; losing it must not stop the canvas appearing.
  }
}

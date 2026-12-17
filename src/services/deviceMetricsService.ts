import type { DeviceStats } from '../types/widget';

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<{
    level: number;
    charging: boolean;
    addEventListener?: (type: string, listener: () => void) => void;
    removeEventListener?: (type: string, listener: () => void) => void;
  }>;
  deviceMemory?: number;
}

const DEFAULT_STORAGE_TOTAL = 128 * 1024 * 1024 * 1024;
const DEFAULT_STORAGE_USED = Math.round(DEFAULT_STORAGE_TOTAL * 0.36);

export async function readDeviceStats(): Promise<DeviceStats> {
  const nav = navigator as NavigatorWithBattery;

  // 1. Battery
  let batteryLevel = 82;
  let isCharging = false;
  if (typeof nav.getBattery === 'function') {
    try {
      const battery = await nav.getBattery();
      batteryLevel = Math.round(battery.level * 100);
      isCharging = battery.charging;
    } catch {
      // Fallback to default
    }
  }

  // 2. Storage (browser origin estimate or simulated 128 GB device storage)
  let storageTotalBytes = DEFAULT_STORAGE_TOTAL;
  let storageUsedBytes = DEFAULT_STORAGE_USED;
  if (navigator.storage && typeof navigator.storage.estimate === 'function') {
    try {
      const estimate = await navigator.storage.estimate();
      if (estimate.quota && estimate.quota > 0) {
        storageTotalBytes = estimate.quota;
        storageUsedBytes = estimate.usage ?? Math.round(estimate.quota * 0.18);
      }
    } catch {
      // Fallback
    }
  }
  const storageFreeBytes = Math.max(0, storageTotalBytes - storageUsedBytes);
  const storageUsedPct =
    storageTotalBytes > 0 ? Math.round((storageUsedBytes / storageTotalBytes) * 100) : 0;

  // 3. RAM
  const deviceMemGb = typeof nav.deviceMemory === 'number' && nav.deviceMemory > 0 ? nav.deviceMemory : 8;
  const ramTotalBytes = deviceMemGb * 1024 * 1024 * 1024;
  const ramUsedPct = 62;
  const ramUsedBytes = Math.round(ramTotalBytes * (ramUsedPct / 100));
  const ramFreeBytes = Math.max(0, ramTotalBytes - ramUsedBytes);

  return {
    batteryLevel,
    isCharging,
    storageTotalBytes,
    storageUsedBytes,
    storageFreeBytes,
    storageUsedPct,
    ramTotalBytes,
    ramUsedBytes,
    ramFreeBytes,
    ramUsedPct,
    temperatureC: 28,
  };
}

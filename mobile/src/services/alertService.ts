/**
 * alertService.ts
 * Triggers the alert pipeline: in-app modal + backend (Twilio SMS + email).
 */
import { alertsApi } from './api';

export type AlertType = 'critical_hr' | 'low_hr' | 'high_bp' | 'disconnected' | 'ai_risk';

export async function triggerAlert(
  type: AlertType,
  message: string,
  heartRate?: number
): Promise<void> {
  try {
    await alertsApi.trigger({ type, message, heartRate });
    console.log('[Alert] Alert triggered:', type, message);
  } catch (err) {
    console.error('[Alert] Failed to trigger alert:', err);
  }
}

export function checkVitalThresholds(
  heartRate: number | null,
  systolic: number | null
): AlertType | null {
  if (heartRate !== null) {
    if (heartRate > 150) return 'critical_hr';
    if (heartRate < 40) return 'low_hr';
  }
  if (systolic !== null && systolic > 180) return 'high_bp';
  return null;
}

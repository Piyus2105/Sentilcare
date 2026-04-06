/**
 * bleParser.ts
 * Pure, testable byte-parsing functions for all standard GATT characteristics.
 * No BLE library dependencies — only Node Buffer.
 */

// ─── Heart Rate Measurement (0x2A37) ─────────────────────────────────────────
/**
 * Parses a Heart Rate Measurement characteristic value.
 * Byte 0 flags: bit0 = 1 means HR is uint16 at bytes 1-2, else uint8 at byte 1.
 */
export function parseHeartRate(base64Value: string): number {
  const bytes = Buffer.from(base64Value, 'base64');
  const flags = bytes[0];
  const isUint16 = (flags & 0x01) !== 0;
  return isUint16 ? bytes.readUInt16LE(1) : bytes[1];
}

// ─── IEEE 11073 SFLOAT helper ─────────────────────────────────────────────────
/**
 * Reads a 16-bit IEEE 11073 SFLOAT from a Buffer at a given byte offset.
 * Used by Blood Pressure and other health measurements.
 */
export function parseSFLOAT(bytes: Buffer, offset: number): number {
  const raw = bytes.readUInt16LE(offset);
  let mantissa = raw & 0x0fff;
  const exponentRaw = raw >> 12;
  if (mantissa >= 0x0800) mantissa -= 0x1000;
  const expValue = exponentRaw >= 0x08 ? exponentRaw - 0x10 : exponentRaw;
  return mantissa * Math.pow(10, expValue);
}

// ─── Blood Pressure Measurement (0x2A35) ─────────────────────────────────────
export interface BloodPressureReading {
  systolic: number;
  diastolic: number;
  meanArterial: number;
}

/**
 * Parses a Blood Pressure Measurement characteristic.
 * Bytes 1-2: systolic (SFLOAT), 3-4: diastolic, 5-6: MAP — all in mmHg.
 */
export function parseBloodPressure(base64Value: string): BloodPressureReading {
  const bytes = Buffer.from(base64Value, 'base64');
  return {
    systolic: parseSFLOAT(bytes, 1),
    diastolic: parseSFLOAT(bytes, 3),
    meanArterial: parseSFLOAT(bytes, 5),
  };
}

// ─── RSC Measurement (0x2A53) ─────────────────────────────────────────────────
/**
 * Parses a Running Speed and Cadence measurement.
 * Cumulative stride count is at offset 6 (uint32); multiply by 2 for steps.
 */
export function parseSteps(base64Value: string): number {
  const bytes = Buffer.from(base64Value, 'base64');
  if (bytes.length >= 10) {
    return bytes.readUInt32LE(6) * 2; // 2 steps per stride
  }
  return 0;
}

// ─── Battery Level (0x2A19) ───────────────────────────────────────────────────
/**
 * Parses simple battery level — single byte, 0-100%.
 */
export function parseBatteryLevel(base64Value: string): number {
  const bytes = Buffer.from(base64Value, 'base64');
  return Math.min(100, Math.max(0, bytes[0]));
}

// ─── Calories (derived, MET-based) ───────────────────────────────────────────
/**
 * Estimates calorie burn using a MET formula.
 * MET value depends on heart rate intensity zone.
 * Requires user weight (kg) and age (years).
 */
export function estimateCalories(
  steps: number,
  heartRate: number,
  weightKg: number,
  ageYears: number
): number {
  const MET = heartRate < 100 ? 3.5 : heartRate < 130 ? 6.0 : 9.0;
  const durationHours = (steps / 100) / 60; // rough estimate
  return parseFloat((MET * weightKg * durationHours).toFixed(1));
}

// ─── RSSI → Signal Quality ────────────────────────────────────────────────────
export type SignalQuality = 'excellent' | 'good' | 'poor';

export function rssiToQuality(rssi: number): SignalQuality {
  if (rssi > -60) return 'excellent';
  if (rssi > -75) return 'good';
  return 'poor';
}

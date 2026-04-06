import { VitalPayload } from './api';

export class MockSimulator {
  private interval: NodeJS.Timeout | null = null;
  private onData: (data: VitalPayload) => void;

  constructor(onData: (data: VitalPayload) => void) {
    this.onData = onData;
  }

  private steps = 4200;
  private calories = 1450;

  start() {
    if (this.interval) return;

    console.log('🧪 [Simulator] Starting mock smartwatch emanation...');
    
    this.interval = setInterval(() => {
      // Realistic ranges
      const heartRate = Math.floor(65 + Math.random() * 30); // 65-95
      const systolic = Math.floor(115 + Math.random() * 10); // 115-125
      const diastolic = Math.floor(75 + Math.random() * 10);  // 75-85
      
      // Incrementals
      this.steps += Math.floor(Math.random() * 16); // 0-15
      this.calories += Math.random() * 0.5; // slow burn

      const payload: VitalPayload = {
        heartRate,
        systolic,
        diastolic,
        steps: this.steps,
        calories: this.calories,
        spo2: Math.floor(95 + Math.random() * 6), // 95-100
        source: 'manual', 
      };

      this.onData(payload);
    }, 2500); // Emit every 2.5 seconds
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      console.log('🧪 [Simulator] Stopped');
    }
  }
}

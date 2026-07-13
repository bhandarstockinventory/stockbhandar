import { IClock } from './IClock';

export class MockClock implements IClock {
  private baseTime: number;

  constructor(initialTime?: Date | number) {
    this.baseTime = initialTime ? new Date(initialTime).getTime() : Date.now();
  }

  public currentTime(): Date {
    return new Date(this.baseTime);
  }

  public currentUtc(): Date {
    const now = new Date(this.baseTime);
    return new Date(Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      now.getUTCHours(),
      now.getUTCMinutes(),
      now.getUTCSeconds(),
      now.getUTCMilliseconds()
    ));
  }

  public currentDate(timezone?: string): Date {
    const now = new Date(this.baseTime);
    if (!timezone) {
      return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    }

    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric'
    });
    const parts = formatter.formatToParts(now);
    const year = parseInt(parts.find(p => p.type === 'year')!.value);
    const month = parseInt(parts.find(p => p.type === 'month')!.value) - 1;
    const day = parseInt(parts.find(p => p.type === 'day')!.value);

    return new Date(year, month, day, 0, 0, 0, 0);
  }

  public travel(durationMs: number): void {
    this.baseTime += durationMs;
  }

  public setTime(time: Date | number): void {
    this.baseTime = new Date(time).getTime();
  }
}

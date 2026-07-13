export interface IClock {
  currentTime(): Date;
  currentUtc(): Date;
  currentDate(timezone?: string): Date;
}

export class DateUtils {
  public static toUtc(date: Date): Date {
    return new Date(date.getTime() + date.getTimezoneOffset() * 60000);
  }

  public static nowUtc(): Date {
    const now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000);
  }

  public static isValid(date: any): boolean {
    return date instanceof Date && !isNaN(date.getTime());
  }

  public static addDays(date: Date, days: number): Date {
    const copy = new Date(date.getTime());
    copy.setDate(copy.getDate() + days);
    return copy;
  }
}

import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import {
  Pbkdf2PasswordHasher,
  SystemClock,
  MockClock,
  UuidGenerator,
  MockIdGenerator,
  InMemorySequenceGenerator,
  SystemCurrencyService,
  SystemNumberFormatter,
  InMemorySettingsService,
  InMemoryFeatureFlagService,
  InMemoryAuthorizationService,
  ZodValidationService,
  ConsoleLogger,
  ConsoleAuditLogger
} from '../index';
import {
  Permission,
  Role,
  SettingKey,
  FeatureKey,
  SequenceKey,
  Money,
  DomainError
} from '@app/shared';

describe('Platform Services Infrastructure Certification', () => {

  // --- Password Hasher ---
  it('should hash and verify passwords using PBKDF2 Web Crypto', async () => {
    const hasher = new Pbkdf2PasswordHasher();
    const password = 'SuperSecret123!';

    const hash = await hasher.hash(password);
    expect(hash).toContain(':');

    const verified = await hasher.verify(password, hash);
    expect(verified).toBe(true);

    const failed = await hasher.verify('wrongpassword', hash);
    expect(failed).toBe(false);
  });

  // --- Clock ---
  it('should retrieve current time boundaries and support mock time-travel', () => {
    const sysClock = new SystemClock();
    expect(sysClock.currentTime()).toBeInstanceOf(Date);
    expect(sysClock.currentUtc().getTime()).toBeLessThanOrEqual(Date.now() + 100);

    const mockTime = new Date('2026-07-13T10:00:00.000Z').getTime();
    const mockClock = new MockClock(mockTime);

    expect(mockClock.currentTime().getTime()).toBe(mockTime);

    // Test travel
    mockClock.travel(1000 * 60 * 10); // 10 minutes
    expect(mockClock.currentTime().getTime()).toBe(mockTime + 1000 * 60 * 10);

    // Test setTime
    const newTime = new Date('2026-07-14T00:00:00.000Z');
    mockClock.setTime(newTime);
    expect(mockClock.currentTime().getTime()).toBe(newTime.getTime());
  });

  // --- Clock Timezone ---
  it('should normalize currentDate in SystemClock and MockClock based on timezone', () => {
    const mockTime = new Date('2026-07-13T22:00:00Z'); // 10 PM UTC is 3:30 AM July 14th in Asia/Kolkata
    const mockClock = new MockClock(mockTime);

    const kolkataDate = mockClock.currentDate('Asia/Kolkata');
    expect(kolkataDate.getDate()).toBe(14);
    expect(kolkataDate.getHours()).toBe(0);

    const utcDate = mockClock.currentDate('UTC');
    expect(utcDate.getDate()).toBe(13);
    expect(utcDate.getHours()).toBe(0);
  });

  // --- ID Generator ---
  it('should generate valid UUIDs and support sequential mock IDs', () => {
    const generator = new UuidGenerator();
    const uuid = generator.generateUuid();
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);

    const mockGen = new MockIdGenerator();
    expect(mockGen.generateUuid()).toBe('uuid-1');
    expect(mockGen.generateUuid()).toBe('uuid-2');
    expect(mockGen.generateCorrelationId()).toBe('corr-1');
    expect(mockGen.generateRequestId()).toBe('req-1');
  });

  // --- Sequence Generator ---
  it('should increment sequences per sequence key', async () => {
    const seqGen = new InMemorySequenceGenerator();
    const key1 = new SequenceKey('Invoice');
    const key2 = new SequenceKey('PO');

    expect(await seqGen.next(key1)).toBe(1);
    expect(await seqGen.next(key1)).toBe(2);
    expect(await seqGen.next(key2)).toBe(1);
  });

  // --- Currency Service (Penny-Precise Allocation) ---
  it('should allocate money proportionally with zero rounding loss', () => {
    const currencyService = new SystemCurrencyService();
    const money = new Money(100, 'INR');

    const allocated = currencyService.allocate(money, [1, 1, 1]);
    expect(allocated).toHaveLength(3);
    expect(allocated[0].amount).toBe(34);
    expect(allocated[1].amount).toBe(33);
    expect(allocated[2].amount).toBe(33);

    const sum = allocated.reduce((acc, m) => acc + m.amount, 0);
    expect(sum).toBe(100);
  });

  it('should round and format money', () => {
    const currencyService = new SystemCurrencyService();
    const money = new Money(10050, 'INR');

    expect(currencyService.format(money, 'en-IN')).toContain('100.50');

    const rounded = currencyService.round(money, 0);
    expect(rounded.amount).toBe(10100);
  });

  // --- Number Formatter ---
  it('should format decimals, quantities, and percentages correctly', () => {
    const formatter = new SystemNumberFormatter();
    expect(formatter.formatInteger(1234)).toBe('1,234');
    expect(formatter.formatDecimal(12.345, 2)).toBe('12.35');
    expect(formatter.formatQuantity(5.5, 3)).toBe('5.500');
    expect(formatter.formatPercent(18, 0)).toBe('18%');
  });

  // --- Settings Service ---
  it('should save and retrieve settings using SettingKey', async () => {
    const settings = new InMemorySettingsService();
    const key = new SettingKey('pos.receipt.footer');

    await settings.setSetting('tenant-1', key, 'Thank you for shopping!');
    const value = await settings.getSetting('tenant-1', key);
    expect(value).toBe('Thank you for shopping!');

    const val2 = await settings.getSetting('tenant-1', new SettingKey('pos.tax.default'), 18);
    expect(val2).toBe(18);
  });

  // --- Feature Flags ---
  it('should retrieve feature flags using FeatureKey', async () => {
    const flags = new InMemoryFeatureFlagService();
    const feature = new FeatureKey('bulk-checkout');

    expect(await flags.isEnabled(feature, 't-1')).toBe(false);

    await flags.setEnabled(feature, 't-1', true);
    expect(await flags.isEnabled(feature, 't-1')).toBe(true);

    await flags.setEnabled(feature, 't-1', false, 'u-1');
    expect(await flags.isEnabled(feature, 't-1', 'u-1')).toBe(false);
    expect(await flags.isEnabled(feature, 't-1', 'u-2')).toBe(true);
  });

  // --- Authorization Service ---
  it('should check permissions and roles, and support authorize guard assertions', async () => {
    const authService = new InMemoryAuthorizationService();
    const p1 = new Permission('catalog:write');
    const r1 = new Role('CASHIER');

    await authService.grantPermission('user-1', p1);
    await authService.assignRole('user-1', r1);

    expect(await authService.isAuthorized('user-1', p1, 'tenant-1')).toBe(true);
    expect(await authService.hasRole('user-1', r1, 'tenant-1')).toBe(true);

    await expect(authService.authorize('user-1', p1, 'tenant-1')).resolves.not.toThrow();

    const p2 = new Permission('billing:delete');
    try {
      await authService.authorize('user-1', p2, 'tenant-1');
      expect.fail('Should have thrown an error');
    } catch (e: any) {
      expect(e).toBeInstanceOf(DomainError);
      expect(e.code).toBe('UNAUTHORIZED');
    }
  });

  // --- Validation Service ---
  it('should validate schemas and safely capture parse errors', async () => {
    const validation = new ZodValidationService();
    const schema = z.object({
      name: z.string(),
      age: z.number().min(18)
    });

    const goodData = { name: 'Alice', age: 30 };
    const badData = { name: 'Bob', age: 10 };

    const okRes = validation.validate(schema, goodData);
    expect(okRes.isSuccess).toBe(true);
    expect(okRes.value).toEqual(goodData);

    const failRes = validation.validate(schema, badData);
    expect(failRes.isSuccess).toBe(false);
    expect(failRes.error).toBeInstanceOf(DomainError);

    expect(validation.validateOrThrow(schema, goodData)).toEqual(goodData);
    expect(() => validation.validateOrThrow(schema, badData)).toThrow();

    const asyncRes = await validation.validateAsync(schema, goodData);
    expect(asyncRes.isSuccess).toBe(true);
  });

  // --- Structured Logger & Audit Logger ---
  it('should run ConsoleLogger and ConsoleAuditLogger without exception', async () => {
    const logger = new ConsoleLogger();
    const auditLogger = new ConsoleAuditLogger();

    expect(() => logger.info('System initiated', { version: '1.0.0' })).not.toThrow();
    await expect(auditLogger.audit('UserLogin', 'u-1', 't-1', { ip: '127.0.0.1' })).resolves.not.toThrow();
  });
});

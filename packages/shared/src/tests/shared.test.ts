import { describe, it, expect } from 'vitest';
import {
  Entity,
  AggregateRoot,
  ValueObject,
  DomainEvent,
  DomainError,
  Result,
  Maybe,
  Money,
  Quantity,
  Percentage,
  Address,
  Email,
  Phone,
  GSTIN,
  HSNCode,
  UuidUtils,
  DateUtils
} from '../index';

// Helper classes for testing abstract patterns
class TestEntity extends Entity<string> {
  constructor(id: string, public readonly name: string) {
    super(id);
  }
}

class TestEvent extends DomainEvent {
  constructor(aggregateId: string, public readonly payload: string, eventId: string) {
    super('TestEventOccurred', aggregateId, eventId);
  }
}

class TestAggregate extends AggregateRoot<string> {
  constructor(id: string) {
    super(id);
  }
  public doSomething(data: string) {
    this.addDomainEvent(new TestEvent(this.id, data, 'event-id-123'));
  }
}

class TestValueObject extends ValueObject {
  constructor(public readonly a: number, public readonly nested?: ValueObject) {
    super();
  }
}

describe('Shared Kernel Primitives & DDD base classes', () => {

  describe('DDD Entity', () => {
    it('should support equality by ID', () => {
      const e1 = new TestEntity('1', 'Alice');
      const e2 = new TestEntity('1', 'Bob');
      const e3 = new TestEntity('2', 'Alice');
      expect(e1.equals(e2)).toBe(true);
      expect(e1.equals(e3)).toBe(false);
    });

    it('should disallow null or empty IDs', () => {
      expect(() => new TestEntity(null as any, 'Bob')).toThrow();
    });
  });

  describe('DDD AggregateRoot & DomainEvent', () => {
    it('should queue and clear raised events correctly', () => {
      const aggregate = new TestAggregate('agg-1');
      expect(aggregate.domainEvents.length).toBe(0);

      aggregate.doSomething('event-payload');
      expect(aggregate.domainEvents.length).toBe(1);
      expect(aggregate.domainEvents[0].eventName).toBe('TestEventOccurred');
      expect(aggregate.domainEvents[0].eventId).toBe('event-id-123');

      aggregate.clearDomainEvents();
      expect(aggregate.domainEvents.length).toBe(0);
    });
  });

  describe('DDD ValueObject', () => {
    it('should check structural/deep equality', () => {
      const v1 = new TestValueObject(1, new TestValueObject(2));
      const v2 = new TestValueObject(1, new TestValueObject(2));
      const v3 = new TestValueObject(1, new TestValueObject(3));

      expect(v1.equals(v2)).toBe(true);
      expect(v1.equals(v3)).toBe(false);
    });
  });

  describe('DomainError', () => {
    it('should freeze code and message properties', () => {
      const err = new DomainError('INVALID_INPUT', 'The value is invalid', { field: 'test' });
      expect(err.code).toBe('INVALID_INPUT');
      expect(err.message).toBe('The value is invalid');
      expect(err.metadata).toEqual({ field: 'test' });
      expect(() => { (err as any).code = 'NEW_CODE'; }).toThrow();
    });
  });

  describe('Result Monad', () => {
    it('should support Ok pipelines', () => {
      const res = Result.ok<number>(10);
      expect(res.isSuccess).toBe(true);
      expect(res.value).toBe(10);
      
      const mapped = res.map(val => val * 2);
      expect(mapped.value).toBe(20);
    });

    it('should support Fail pipelines', () => {
      const res = Result.fail<number>('Computation failed');
      expect(res.isFailure).toBe(true);
      expect(() => res.value).toThrow();
      expect(res.error.message).toBe('Computation failed');
    });

    it('should combine multiple Results and return failure if any fails', () => {
      const r1 = Result.ok(1);
      const r2 = Result.fail('Failure 2');
      const combined = Result.combine([r1, r2]);
      expect(combined.isFailure).toBe(true);
      expect(combined.error.message).toBe('Failure 2');
    });
  });

  describe('Maybe Monad', () => {
    it('should check presence or absence of values', () => {
      const m1 = Maybe.some('hello');
      expect(m1.hasValue).toBe(true);
      expect(m1.value).toBe('hello');

      const m2 = Maybe.none();
      expect(m2.hasNoValue).toBe(true);
      expect(() => m2.value).toThrow();

      const m3 = Maybe.from(null);
      expect(m3.hasNoValue).toBe(true);
    });

    it('should map values correctly', () => {
      const m = Maybe.some('test').map(val => val.toUpperCase());
      expect(m.value).toBe('TEST');
    });
  });

  describe('Money Primitive', () => {
    it('should instantiate and convert decimal values safely', () => {
      const m1 = Money.fromDecimal(10.50, 'INR');
      expect(m1.amount).toBe(105000);
      expect(m1.toDecimal()).toBe(10.50);

      const m2 = new Money(105000, 'INR');
      expect(m1.equals(m2)).toBe(true);
    });

    it('should support arithmetic operations', () => {
      const m1 = Money.fromDecimal(10.50);
      const m2 = Money.fromDecimal(5.25);

      expect(m1.add(m2).toDecimal()).toBe(15.75);
      expect(m1.subtract(m2).toDecimal()).toBe(5.25);
      expect(m1.multiply(2).toDecimal()).toBe(21.00);
    });

    it('should fail on currency mismatch arithmetic', () => {
      const m1 = Money.fromDecimal(10.00, 'INR');
      const m2 = Money.fromDecimal(10.00, 'USD');
      expect(() => m1.add(m2)).toThrow();
    });
  });

  describe('Quantity Primitive', () => {
    it('should support decimals with precision factors', () => {
      const q1 = Quantity.fromDecimal(1.25, 'kg', 2);
      expect(q1.amount).toBe(125);
      expect(q1.toDecimal()).toBe(1.25);

      const q2 = Quantity.fromDecimal(1.25, 'kg', 2);
      expect(q1.equals(q2)).toBe(true);
    });
  });

  describe('Percentage Primitive', () => {
    it('should calculate fractional portions accurately', () => {
      const p = new Percentage(18); // 18% GST
      const m = Money.fromDecimal(100);
      expect(p.applyTo(m).toDecimal()).toBe(18.00);
    });
  });

  describe('Contact Details', () => {
    it('should validate Email addresses', () => {
      const email = new Email('skhad@example.com');
      expect(email.value).toBe('skhad@example.com');
      expect(() => new Email('invalid-email')).toThrow();
    });

    it('should validate Phone numbers', () => {
      const phone = new Phone('9876543210');
      expect(phone.value).toBe('9876543210');
      expect(() => new Phone('123')).toThrow();
    });

    it('should validate Indian GSTIN format', () => {
      const gstin = new GSTIN('27AAPCS1234K1Z0');
      expect(gstin.value).toBe('27AAPCS1234K1Z0');
      expect(() => new GSTIN('invalid-gstin')).toThrow();
    });

    it('should validate HSN Code', () => {
      const hsn = new HSNCode('8471');
      expect(hsn.value).toBe('8471');
      expect(() => new HSNCode('8471-abc')).toThrow();
    });

    it('should validate Address requirements', () => {
      const addr = new Address('123 Main St', 'Mumbai', 'Maharashtra', '400001');
      expect(addr.street).toBe('123 Main St');
      expect(addr.country).toBe('India');
    });
  });

  describe('UuidUtils', () => {
    it('should generate and check UUID v4 format successfully', () => {
      const uuid = UuidUtils.generate();
      expect(UuidUtils.isValid(uuid)).toBe(true);
      expect(UuidUtils.isValid('invalid-uuid')).toBe(false);
    });
  });

  describe('DateUtils', () => {
    it('should normalise timezone conversions', () => {
      const d = new Date();
      const utc = DateUtils.toUtc(d);
      expect(DateUtils.isValid(utc)).toBe(true);
    });
  });

});

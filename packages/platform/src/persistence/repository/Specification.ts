export type Operator = 'EQ' | 'NEQ' | 'GT' | 'GTE' | 'LT' | 'LTE' | 'LIKE' | 'IN' | 'AND' | 'OR' | 'NOT';

export type PrimitiveValue = string | number | boolean | Date | null;

export interface CriteriaExpression {
  readonly field?: string;
  readonly operator: Operator;
  readonly value?: PrimitiveValue | PrimitiveValue[];
  readonly left?: CriteriaExpression;
  readonly right?: CriteriaExpression;
}

export interface PageRequest {
  readonly limit: number;
  readonly offset?: number;
}

export interface SortExpression {
  readonly field: string;
  readonly direction: 'ASC' | 'DESC';
}

export abstract class Specification<T> {
  abstract toExpression(): CriteriaExpression;

  and(other: Specification<T>): Specification<T> {
    return new AndSpecification(this, other);
  }

  or(other: Specification<T>): Specification<T> {
    return new OrSpecification(this, other);
  }

  not(): Specification<T> {
    return new NotSpecification(this);
  }
}

export class FieldSpecification<T> extends Specification<T> {
  constructor(
    public readonly field: string,
    public readonly operator: Operator,
    public readonly value: PrimitiveValue | PrimitiveValue[]
  ) {
    super();
  }
  toExpression(): CriteriaExpression {
    return { field: this.field, operator: this.operator, value: this.value };
  }
}

class AndSpecification<T> extends Specification<T> {
  constructor(private readonly left: Specification<T>, private readonly right: Specification<T>) {
    super();
  }
  toExpression(): CriteriaExpression {
    return { operator: 'AND', left: this.left.toExpression(), right: this.right.toExpression() };
  }
}

class OrSpecification<T> extends Specification<T> {
  constructor(private readonly left: Specification<T>, private readonly right: Specification<T>) {
    super();
  }
  toExpression(): CriteriaExpression {
    return { operator: 'OR', left: this.left.toExpression(), right: this.right.toExpression() };
  }
}

class NotSpecification<T> extends Specification<T> {
  constructor(private readonly spec: Specification<T>) {
    super();
  }
  toExpression(): CriteriaExpression {
    return { operator: 'NOT', left: this.spec.toExpression() };
  }
}

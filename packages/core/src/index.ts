export type UserId = string & { readonly __brand: 'UserId' };
export type CheckInId = string & { readonly __brand: 'CheckInId' };

export type Result<Ok, Err> =
  | { readonly ok: true; readonly value: Ok }
  | { readonly ok: false; readonly error: Err };

export interface DomainEvent<T extends string = string> {
  readonly type: T;
  readonly occurredAt: Date;
}

export interface CheckInCompletedEvent extends DomainEvent<'CheckInCompleted'> {
  readonly checkInId: CheckInId;
  readonly userId: UserId;
  readonly emotionalState: string;
}

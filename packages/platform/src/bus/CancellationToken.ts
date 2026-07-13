export class CancellationToken {
  private _isCancelled = false;
  private readonly listeners: (() => void)[] = [];

  /**
   * Internal method called by CancellationTokenSource to trigger cancellation.
   */
  internalCancel(): void {
    if (this._isCancelled) return;
    this._isCancelled = true;
    this.listeners.forEach(fn => {
      try {
        fn();
      } catch (err) {
        console.error("Error in cancellation listener:", err);
      }
    });
  }

  public get isCancellationRequested(): boolean {
    return this._isCancelled;
  }

  public register(fn: () => void): void {
    if (this._isCancelled) {
      fn();
    } else {
      this.listeners.push(fn);
    }
  }

  public throwIfCancellationRequested(): void {
    if (this._isCancelled) {
      throw new Error("Operation cancelled.");
    }
  }
}

export class CancellationTokenSource {
  public readonly token = new CancellationToken();

  public cancel(): void {
    this.token.internalCancel();
  }
}

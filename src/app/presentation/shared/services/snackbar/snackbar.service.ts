import { Injectable, signal } from '@angular/core';

export interface SnackbarMessage {
  id: number;
  text: string;
}

const DURATION_MS = 4000;

@Injectable({ providedIn: 'root' })
export class SnackbarService {
  private nextId = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly current = signal<SnackbarMessage | null>(null);

  readonly message = this.current.asReadonly();

  show(text: string): void {
    clearTimeout(this.timer);
    this.current.set({ id: this.nextId++, text });
    this.timer = setTimeout(() => this.dismiss(), DURATION_MS);
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
  }
}

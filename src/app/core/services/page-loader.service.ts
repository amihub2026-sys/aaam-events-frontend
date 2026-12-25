
import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PageLoaderService {

  readonly loading = signal(false);

  private requests = 0;
  private navigating = false;

  startRequest(): void {
    this.requests++;
    this.update();
  }

  endRequest(): void {
    this.requests = Math.max(0, this.requests - 1);
    this.update();
  }

  startNavigation(): void {
    this.navigating = true;
    this.update();
  }

  endNavigation(): void {
    this.navigating = false;
    this.update();
  }

  private update(): void {
    this.loading.set(
      this.navigating || this.requests > 0
    );
  }
}

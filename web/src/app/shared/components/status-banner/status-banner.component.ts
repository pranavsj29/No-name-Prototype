import { Component, input } from '@angular/core';

@Component({
  selector: 'app-status-banner',
  template: `
    @if (message()) {
      <p class="status" [class.error]="isError()">{{ message() }}</p>
    }
  `,
})
export class StatusBannerComponent {
  readonly message = input<string | null>(null);
  readonly isError = input(false);
}

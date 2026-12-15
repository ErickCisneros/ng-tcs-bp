import { Component, computed, input, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-logo-avatar',
  styleUrl: './logo-avatar.scss',
  templateUrl: './logo-avatar.html',
})
export class LogoAvatar {
  readonly src = input<string>('');
  readonly name = input.required<string>();

  protected readonly failedSrc = signal<string | null>(null);

  protected readonly showImage = computed(() => !!this.src() && this.failedSrc() !== this.src());

  protected readonly initials = computed(() =>
    this.name()
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join(''),
  );
}

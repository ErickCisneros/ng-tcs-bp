import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Avatar que muestra el logo de un producto o, si no hay logo o no carga, sus iniciales. */
@Component({
  selector: 'app-logo-avatar',
  imports: [TranslatePipe],
  templateUrl: './logo-avatar.component.html',
  styleUrl: './logo-avatar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoAvatarComponent {
  /** URL de la imagen del logo. */
  readonly src = input<string>('');
  /** Nombre del que se obtienen las iniciales. */
  readonly name = input.required<string>();

  /** Última URL cuya carga falló. */
  protected readonly failedSrc = signal<string | null>(null);

  /** `true` si hay una URL y no ha fallado su carga. */
  protected readonly showImage = computed(() => !!this.src() && this.failedSrc() !== this.src());

  /** Iniciales en mayúsculas de las dos primeras palabras del nombre. */
  protected readonly initials = computed(() =>
    this.name()
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join(''),
  );
}

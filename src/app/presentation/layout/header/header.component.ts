import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
// Importación directa: la cabecera va en el bundle inicial.
import { LanguageSwitchComponent } from '@presentation/shared/components/language-switch';
import { filter, map } from 'rxjs';

/** Ruta del listado de productos, donde no se muestra el botón de regreso. */
const LIST_URL = '/products';

/**
 * Cabecera global de la aplicación.
 *
 * @remarks
 * Muestra un enlace de regreso al listado cuando la ruta activa no es `/products` y, a la
 * derecha, el switch ES/EN para cambiar el idioma.
 */
@Component({
  selector: 'app-header',
  imports: [RouterLink, NgOptimizedImage, TranslatePipe, LanguageSwitchComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private readonly router = inject(Router);

  /** `true` cuando la navegación actual no está en el listado de productos. */
  protected readonly showBack = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects.split(/[?#]/)[0] !== LIST_URL),
    ),
    { initialValue: false },
  );
}

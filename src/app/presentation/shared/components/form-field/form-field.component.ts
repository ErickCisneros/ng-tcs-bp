import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TranslatableMessage } from '../../i18n';

/**
 * Contenedor de un campo de formulario con su etiqueta y mensaje de error.
 *
 * @remarks
 * El control se proyecta como contenido. La etiqueta y el error se reciben como claves de
 * traducción.
 */
@Component({
  selector: 'app-form-field',
  imports: [TranslatePipe],
  templateUrl: './form-field.component.html',
  styleUrl: './form-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldComponent {
  /** Clave de traducción de la etiqueta. */
  readonly label = input.required<string>();
  /** `id` del control asociado a la etiqueta. */
  readonly controlId = input.required<string>();
  /** Mensaje de error a traducir y mostrar, o `null`. */
  readonly error = input<TranslatableMessage | null>(null);
}

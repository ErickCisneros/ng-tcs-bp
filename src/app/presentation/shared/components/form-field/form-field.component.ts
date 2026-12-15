import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Contenedor de un campo de formulario con su etiqueta y mensaje de error.
 *
 * @remarks
 * El control se proyecta como contenido.
 */
@Component({
  selector: 'app-form-field',
  templateUrl: './form-field.component.html',
  styleUrl: './form-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldComponent {
  /** Texto de la etiqueta. */
  readonly label = input.required<string>();
  /** `id` del control asociado a la etiqueta. */
  readonly controlId = input.required<string>();
  /** Mensaje de error a mostrar, o `null`. */
  readonly error = input<string | null>(null);
}

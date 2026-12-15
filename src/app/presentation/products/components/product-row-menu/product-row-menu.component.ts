import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

/** Contador para generar identificadores únicos de menú. */
let nextMenuId = 0;

/**
 * Menú de acciones (editar / eliminar) de una fila de la tabla de productos.
 *
 * @remarks
 * Usa la API nativa `popover` y se posiciona bajo el botón que lo abre.
 */
@Component({
  selector: 'app-product-row-menu',
  templateUrl: './product-row-menu.component.html',
  styleUrl: './product-row-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductRowMenuComponent {
  /** Nombre del producto, usado en las etiquetas accesibles. */
  readonly productName = input.required<string>();

  /** Se emite al elegir la acción «Editar». */
  readonly edit = output<void>();
  /** Se emite al elegir la acción «Eliminar». */
  readonly remove = output<void>();

  /** Identificador único del elemento del menú. */
  protected readonly menuId = `product-row-menu-${nextMenuId++}`;
  /** Indica si el menú está abierto (`aria-expanded`). */
  protected readonly expanded = signal(false);

  /** Botón que abre el menú. */
  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>('trigger');
  /** Elemento popover del menú. */
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');

  /**
   * Sincroniza el estado al abrir o cerrar el popover y lo posiciona al abrirse.
   *
   * @param event - Evento `toggle` del popover.
   */
  protected onToggle(event: Event): void {
    const isOpen = (event as ToggleEvent).newState === 'open';
    this.expanded.set(isOpen);
    if (isOpen) {
      this.positionMenu();
    }
  }

  /**
   * Cierra el menú y emite la acción seleccionada.
   *
   * @param action - Acción elegida.
   */
  protected select(action: 'edit' | 'remove'): void {
    this.menu().nativeElement.hidePopover();
    if (action === 'edit') {
      this.edit.emit();
    } else {
      this.remove.emit();
    }
  }

  /** Coloca el menú justo debajo del botón, alineado a su borde derecho. */
  private positionMenu(): void {
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    const menu = this.menu().nativeElement;
    menu.style.top = `${rect.bottom + 4}px`;
    menu.style.right = `${document.documentElement.clientWidth - rect.right}px`;
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Contador para generar identificadores únicos de menú. */
let nextMenuId = 0;

/**
 * Menú de acciones (editar / eliminar) de una fila de la tabla de productos.
 *
 * @remarks
 * Usa la API nativa `popover` y se posiciona bajo el botón que lo abre. Como esa posición
 * se calcula al abrir, el menú se cierra ante cualquier scroll (de la página o de la tabla)
 * o al redimensionar la ventana, para no quedar separado de su fila.
 */
@Component({
  selector: 'app-product-row-menu',
  imports: [TranslatePipe],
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
   * Sincroniza el estado al abrir o cerrar el popover; al abrirse lo posiciona y empieza
   * a escuchar el scroll para cerrarlo.
   *
   * @param event - Evento `toggle` del popover.
   */
  /** Cierra el menú; se registra como listener mientras el menú está abierto. */
  private readonly closeMenu = (): void => this.menu().nativeElement.hidePopover();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopClosingOnViewportChanges());
  }

  protected onToggle(event: Event): void {
    const isOpen = (event as ToggleEvent).newState === 'open';
    this.expanded.set(isOpen);
    if (isOpen) {
      this.positionMenu();
      this.closeOnViewportChanges();
    } else {
      this.stopClosingOnViewportChanges();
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
  /**
   * Cierra el menú ante cualquier scroll o cambio de tamaño de la ventana.
   *
   * @remarks
   * El evento `scroll` no burbujea, por eso se escucha en fase de captura: así también
   * se detecta el scroll interno de la tabla.
   */
  private closeOnViewportChanges(): void {
    window.addEventListener('scroll', this.closeMenu, { capture: true, passive: true });
    window.addEventListener('resize', this.closeMenu, { passive: true });
  }

  /** Deja de escuchar el scroll y el cambio de tamaño. */
  private stopClosingOnViewportChanges(): void {
    window.removeEventListener('scroll', this.closeMenu, { capture: true });
    window.removeEventListener('resize', this.closeMenu);
  }

  private positionMenu(): void {
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    const menu = this.menu().nativeElement;
    menu.style.top = `${rect.bottom + 4}px`;
    menu.style.right = `${document.documentElement.clientWidth - rect.right}px`;
  }
}

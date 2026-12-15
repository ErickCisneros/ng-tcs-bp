import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProductModel } from '@domain';
import { ProductTableComponent } from '@presentation/products/components/product-table/product-table';
import { PAGE_SIZE_OPTIONS, ProductsStore } from '@presentation/products/state/products.store';
import { ConfirmModalComponent } from '@presentation/shared/components/confirm-modal/confirm-modal.component';
import { ErrorBanner } from '@presentation/shared/components/error-banner/error-banner';

/**
 * Página con el listado de productos financieros.
 *
 * @remarks
 * Permite buscar, elegir cuántos registros mostrar, editar y eliminar productos
 * (con confirmación en un modal).
 */
@Component({
  selector: 'app-products-list',
  imports: [RouterLink, ErrorBanner, ConfirmModalComponent, ProductTableComponent],
  templateUrl: './products-list.page.html',
  styleUrl: './products-list.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsListPage implements OnInit {
  /** Store compartido de productos. */
  protected readonly store = inject(ProductsStore);
  private readonly router = inject(Router);

  /** Opciones disponibles de cantidad de registros por página. */
  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  /** Mensaje de confirmación del modal de eliminación. */
  protected readonly deleteMessage = computed(
    () => `¿Estás seguro de eliminar el producto ${this.store.pendingDeletion()?.name ?? ''}?`,
  );

  /** Carga los productos al iniciar la página. */
  ngOnInit(): void {
    this.store.load();
  }

  /**
   * Actualiza el término de búsqueda.
   *
   * @param event - Evento `input` del campo de búsqueda.
   */
  protected onSearch(event: Event): void {
    this.store.searchTerm.set((event.target as HTMLInputElement).value);
  }

  /**
   * Actualiza la cantidad de registros a mostrar.
   *
   * @param event - Evento `change` del selector.
   */
  protected onPageSizeChange(event: Event): void {
    this.store.pageSize.set(Number((event.target as HTMLSelectElement).value));
  }

  /**
   * Navega al formulario de edición del producto.
   *
   * @param product - Producto a editar.
   */
  protected onEdit(product: ProductModel): void {
    this.router.navigate(['/products', 'edit', product.id]);
  }
}

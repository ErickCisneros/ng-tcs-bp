import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ProductModel } from '@domain';
import { TranslatePipe } from '@ngx-translate/core';
import { ConfirmModalComponent, ErrorBannerComponent } from '@presentation/shared';
import { ProductTableComponent } from '../../components';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { PAGE_SIZE_OPTIONS, ProductsStore } from '../../state';

/** Tiempo (ms) que se espera tras la última tecla antes de aplicar la búsqueda. */
export const SEARCH_DEBOUNCE_MS = 300;

/**
 * Página con el listado de productos financieros.
 *
 * @remarks
 * Permite buscar (con un pequeño retardo tras la última tecla), paginar, elegir cuántos
 * registros mostrar por página, editar y eliminar productos
 * (con confirmación en un modal).
 */
@Component({
  selector: 'app-products-list',
  imports: [
    RouterLink,
    TranslatePipe,
    ErrorBannerComponent,
    ConfirmModalComponent,
    ProductTableComponent,
  ],
  templateUrl: './products-list.page.html',
  styleUrl: './products-list.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsListPage implements OnInit {
  /** Store compartido de productos. */
  protected readonly store = inject(ProductsStore);
  private readonly router = inject(Router);

  /** Clave de traducción del texto de resultados, en singular o plural. */
  protected readonly resultsKey = computed(() =>
    this.store.totalResults() === 1 ? 'products.list.result' : 'products.list.results',
  );

  /** Opciones disponibles de cantidad de registros por página. */
  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  /** Parámetros del mensaje de confirmación del modal de eliminación. */
  protected readonly deleteParams = computed(() => ({
    name: this.store.pendingDeletion()?.name ?? '',
  }));

  /** Carga los productos al iniciar la página. */
  /** Términos escritos por el usuario, antes de aplicar el retardo. */
  private readonly searchInput = new Subject<string>();

  /** Aplica la búsqueda {@link SEARCH_DEBOUNCE_MS} ms después de la última tecla. */
  private readonly applySearch = this.searchInput
    .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), takeUntilDestroyed())
    .subscribe((term) => this.store.searchTerm.set(term));

  ngOnInit(): void {
    this.store.load();
  }

  /**
   * Registra el término de búsqueda; se aplica tras {@link SEARCH_DEBOUNCE_MS} ms sin escribir.
   *
   * @param event - Evento `input` del campo de búsqueda.
   */
  protected onSearch(event: Event): void {
    this.searchInput.next((event.target as HTMLInputElement).value);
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

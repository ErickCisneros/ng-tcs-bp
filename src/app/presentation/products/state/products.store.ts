import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { DeleteProductUseCase, GetProductsUseCase } from '@application';
import { ProductModel } from '@domain';
import { SnackbarService } from '@presentation/shared';
import { finalize } from 'rxjs';

/** Cantidades de registros por página que puede elegir el usuario. */
export const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;

/**
 * Estado compartido (basado en signals) del listado de productos.
 *
 * @remarks
 * Gestiona la carga, la búsqueda, la paginación por páginas, la eliminación con confirmación y el
 * orden de los productos creados o editados recientemente, que se muestran primero.
 */
@Injectable({ providedIn: 'root' })
export class ProductsStore {
  private readonly getProducts = inject(GetProductsUseCase);
  private readonly deleteProduct = inject(DeleteProductUseCase);
  private readonly snackbar = inject(SnackbarService);

  /** Todos los productos cargados. */
  readonly products = signal<ProductModel[]>([]);
  /** Indica si hay una carga en curso. */
  readonly loading = signal(false);
  /** Clave de traducción del último error de carga, o `null`. */
  readonly error = signal<string | null>(null);
  /** Texto de búsqueda introducido por el usuario. */
  readonly searchTerm = signal('');
  /** Cantidad de productos por página. */
  readonly pageSize = signal<number>(PAGE_SIZE_OPTIONS[0]);

  /** Producto cuya eliminación espera confirmación, o `null`. */
  readonly pendingDeletion = signal<ProductModel | null>(null);
  /** Indica si hay una eliminación en curso. */
  readonly deleting = signal(false);
  /** Clave de traducción del último error de eliminación, o `null`. */
  readonly deleteError = signal<string | null>(null);

  /**
   * Productos ordenados que coinciden con el término de búsqueda
   * (por `id`, nombre o descripción, sin distinguir mayúsculas).
   */
  readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) {
      return this.ordered();
    }
    return this.ordered().filter((product) =>
      [product.id, product.name, product.description].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  });
  /** Cantidad total de productos que coinciden con la búsqueda. */
  readonly totalResults = computed(() => this.filtered().length);

  /** Cantidad de páginas (al menos una, aunque no haya resultados). */
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalResults() / this.pageSize())),
  );

  /**
   * Página solicitada (empezando en 1).
   *
   * @remarks
   * Vuelve a la primera página cada vez que cambian la búsqueda o el tamaño de página.
   */
  private readonly requestedPage = linkedSignal({
    source: () => ({ term: this.searchTerm(), size: this.pageSize() }),
    computation: () => 1,
  });

  /**
   * Página actual (empezando en 1).
   *
   * @remarks
   * Se limita a {@link ProductsStore.totalPages} para no quedar en una página vacía, por
   * ejemplo al eliminar el único producto de la última página.
   */
  readonly page = computed(() => Math.min(this.requestedPage(), this.totalPages()));

  /** Productos de la página actual. */
  readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  /** Identificadores de los productos creados o editados recientemente, del más reciente al más antiguo. */
  private readonly recentIds = signal<string[]>([]);

  /** Productos con los recientes primero; el resto conserva el orden original. */
  private readonly ordered = computed(() => {
    const recent = this.recentIds();
    const rankOf = (id: string): number => {
      const index = recent.indexOf(id);
      return index === -1 ? recent.length : index;
    };
    return [...this.products()].sort((a, b) => rankOf(a.id) - rankOf(b.id));
  });

  /** Carga los productos desde el API y actualiza `loading` y `error`. */
  load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.getProducts
      .execute()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (products) => this.products.set(products),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  /**
   * Va a una página concreta, limitada al rango disponible.
   *
   * @param page - Número de página (empezando en 1).
   */
  goToPage(page: number): void {
    this.requestedPage.set(Math.min(Math.max(1, page), this.totalPages()));
  }

  /** Va a la página siguiente, si existe. */
  nextPage(): void {
    this.goToPage(this.page() + 1);
  }

  /** Va a la página anterior, si existe. */
  previousPage(): void {
    this.goToPage(this.page() - 1);
  }

  /**
   * Solicita eliminar un producto; abre la confirmación.
   *
   * @param product - Producto a eliminar.
   */
  requestDeletion(product: ProductModel): void {
    this.deleteError.set(null);
    this.pendingDeletion.set(product);
  }

  /** Cancela la eliminación pendiente. No hace nada si hay una eliminación en curso. */
  cancelDeletion(): void {
    if (this.deleting()) {
      return;
    }
    this.pendingDeletion.set(null);
    this.deleteError.set(null);
  }

  /**
   * Elimina el producto pendiente de confirmación.
   *
   * @remarks
   * Si tiene éxito, lo quita del listado y muestra una notificación; si falla, guarda el
   * error en {@link ProductsStore.deleteError}.
   */
  confirmDeletion(): void {
    const product = this.pendingDeletion();
    if (!product || this.deleting()) {
      return;
    }

    this.deleting.set(true);
    this.deleteError.set(null);

    this.deleteProduct
      .execute(product.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.products.update((products) => products.filter(({ id }) => id !== product.id));
          this.recentIds.update((ids) => ids.filter((id) => id !== product.id));
          this.pendingDeletion.set(null);
          this.snackbar.show('products.messages.deleted', { name: product.name });
        },
        error: (error: Error) => this.deleteError.set(error.message),
      });
  }

  /**
   * Marca un producto como el más reciente para mostrarlo al inicio del listado.
   *
   * @param id - Identificador del producto.
   */
  markAsRecent(id: string): void {
    this.recentIds.update((ids) => [id, ...ids.filter((recentId) => recentId !== id)]);
  }
}

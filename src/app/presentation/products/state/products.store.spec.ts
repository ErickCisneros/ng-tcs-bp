import { TestBed } from '@angular/core/testing';
import { DeleteProductUseCase, GetProductsUseCase } from '@application';
import { ProductModel } from '@domain';
import { SnackbarService } from '@presentation/shared/services';
import { Subject, of, throwError } from 'rxjs';
import { PAGE_SIZE_OPTIONS, ProductsStore } from './products.store';

const product = (
  id: string,
  name = `Producto ${id}`,
  description = 'Descripción',
): ProductModel => ({
  id,
  name,
  description,
  logo: 'https://example.com/logo.png',
  releaseDate: '2026-01-01',
  revisionDate: '2027-01-01',
});

describe('ProductsStore', () => {
  let getProducts: { execute: ReturnType<typeof vi.fn> };
  let deleteProduct: { execute: ReturnType<typeof vi.fn> };
  let snackbar: { show: ReturnType<typeof vi.fn> };
  let store: ProductsStore;

  beforeEach(() => {
    getProducts = { execute: vi.fn(() => of([product('a'), product('b'), product('c')])) };
    deleteProduct = { execute: vi.fn(() => of(undefined)) };
    snackbar = { show: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        { provide: GetProductsUseCase, useValue: getProducts },
        { provide: DeleteProductUseCase, useValue: deleteProduct },
        { provide: SnackbarService, useValue: snackbar },
      ],
    });
    store = TestBed.inject(ProductsStore);
  });

  it('PAGE_SIZE_OPTIONS ofrece 5, 10 y 20 registros', () => {
    expect(PAGE_SIZE_OPTIONS).toEqual([5, 10, 20]);
  });

  it('inicia vacío y con 5 registros por página', () => {
    expect(store.products()).toEqual([]);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
    expect(store.pageSize()).toBe(5);
    expect(store.pendingDeletion()).toBeNull();
  });

  describe('load', () => {
    it('carga los productos y gestiona loading', () => {
      const response = new Subject<ProductModel[]>();
      getProducts.execute.mockReturnValue(response);

      store.load();
      expect(store.loading()).toBe(true);

      response.next([product('a')]);
      response.complete();
      expect(store.products()).toEqual([product('a')]);
      expect(store.loading()).toBe(false);
    });

    it('guarda el mensaje de error y limpia el anterior al reintentar', () => {
      getProducts.execute.mockReturnValue(throwError(() => new Error('Sin conexión')));
      store.load();
      expect(store.error()).toBe('Sin conexión');
      expect(store.loading()).toBe(false);

      getProducts.execute.mockReturnValue(of([]));
      store.load();
      expect(store.error()).toBeNull();
    });
  });

  describe('búsqueda y paginación', () => {
    beforeEach(() => {
      getProducts.execute.mockReturnValue(
        of([
          product('trj-1', 'Tarjeta de crédito', 'Tarjeta de consumo'),
          product('cta-1', 'Cuenta de ahorros', 'Cuenta para ahorrar'),
          product('inv-1', 'Inversión', 'Depósito a plazo fijo'),
        ]),
      );
      store.load();
    });

    it('sin término de búsqueda muestra todos los productos', () => {
      expect(store.filtered().map(({ id }) => id)).toEqual(['trj-1', 'cta-1', 'inv-1']);
    });

    it.each([
      ['el id', 'CTA', ['cta-1']],
      ['el nombre', 'tarjeta', ['trj-1']],
      ['la descripción', 'plazo', ['inv-1']],
      ['varios campos', 'cuenta', ['cta-1']],
    ])('filtra por %s sin distinguir mayúsculas', (_case, term, ids) => {
      store.searchTerm.set(term);
      expect(store.filtered().map(({ id }) => id)).toEqual(ids);
    });

    it('ignora los espacios alrededor del término', () => {
      store.searchTerm.set('   ');
      expect(store.filtered()).toHaveLength(3);
      store.searchTerm.set('  inversión ');
      expect(store.filtered().map(({ id }) => id)).toEqual(['inv-1']);
    });

    it('visible limita los resultados al tamaño de página', () => {
      store.pageSize.set(2);
      expect(store.visible().map(({ id }) => id)).toEqual(['trj-1', 'cta-1']);
    });
  });

  describe('markAsRecent', () => {
    beforeEach(() => store.load());

    it('muestra primero los productos recientes, el más reciente antes', () => {
      store.markAsRecent('c');
      store.markAsRecent('b');
      expect(store.filtered().map(({ id }) => id)).toEqual(['b', 'c', 'a']);
    });

    it('no duplica un producto marcado dos veces', () => {
      store.markAsRecent('b');
      store.markAsRecent('c');
      store.markAsRecent('b');
      expect(store.filtered().map(({ id }) => id)).toEqual(['b', 'c', 'a']);
    });

    it('no modifica la lista original de productos', () => {
      store.markAsRecent('c');
      expect(store.products().map(({ id }) => id)).toEqual(['a', 'b', 'c']);
    });
  });

  describe('eliminación', () => {
    beforeEach(() => store.load());

    it('requestDeletion deja el producto pendiente y limpia el error previo', () => {
      store.deleteError.set('error previo');
      store.requestDeletion(product('a'));
      expect(store.pendingDeletion()).toEqual(product('a'));
      expect(store.deleteError()).toBeNull();
    });

    it('cancelDeletion descarta la eliminación pendiente', () => {
      store.requestDeletion(product('a'));
      store.deleteError.set('error');
      store.cancelDeletion();
      expect(store.pendingDeletion()).toBeNull();
      expect(store.deleteError()).toBeNull();
    });

    it('cancelDeletion no hace nada mientras se elimina', () => {
      store.requestDeletion(product('a'));
      store.deleting.set(true);
      store.cancelDeletion();
      expect(store.pendingDeletion()).toEqual(product('a'));
    });

    it('confirmDeletion no hace nada sin producto pendiente', () => {
      store.confirmDeletion();
      expect(deleteProduct.execute).not.toHaveBeenCalled();
    });

    it('confirmDeletion no inicia otra eliminación si ya hay una en curso', () => {
      store.requestDeletion(product('a'));
      store.deleting.set(true);
      store.confirmDeletion();
      expect(deleteProduct.execute).not.toHaveBeenCalled();
    });

    it('confirmDeletion elimina el producto y notifica', () => {
      const response = new Subject<void>();
      deleteProduct.execute.mockReturnValue(response);
      store.markAsRecent('a');
      store.requestDeletion(product('a'));

      store.confirmDeletion();
      expect(deleteProduct.execute).toHaveBeenCalledWith('a');
      expect(store.deleting()).toBe(true);

      response.next();
      response.complete();
      expect(store.deleting()).toBe(false);
      expect(store.products().map(({ id }) => id)).toEqual(['b', 'c']);
      expect(store.filtered().map(({ id }) => id)).toEqual(['b', 'c']);
      expect(store.pendingDeletion()).toBeNull();
      expect(snackbar.show).toHaveBeenCalledWith('Producto "Producto a" eliminado con éxito');
    });

    it('confirmDeletion mantiene el producto y guarda el error si falla', () => {
      deleteProduct.execute.mockReturnValue(throwError(() => new Error('No se pudo eliminar')));
      store.requestDeletion(product('a'));

      store.confirmDeletion();
      expect(store.deleting()).toBe(false);
      expect(store.deleteError()).toBe('No se pudo eliminar');
      expect(store.pendingDeletion()).toEqual(product('a'));
      expect(store.products()).toHaveLength(3);
      expect(snackbar.show).not.toHaveBeenCalled();
    });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DeleteProductUseCase, GetProductsUseCase } from '@application';
import { ProductModel } from '@domain';
import { SnackbarService } from '@presentation/shared/services';
import { of, throwError } from 'rxjs';
import { ProductsListPage } from './products-list.page';

const product = (id: string, name: string): ProductModel => ({
  id,
  name,
  description: `Descripción de ${name}`,
  logo: '',
  releaseDate: '2026-01-01',
  revisionDate: '2027-01-01',
});

describe('ProductsListPage', () => {
  const products = Array.from({ length: 7 }, (_, i) => product(`id-${i}`, `Producto ${i}`));

  let fixture: ComponentFixture<ProductsListPage>;
  let element: HTMLElement;
  let getProducts: { execute: ReturnType<typeof vi.fn> };
  let deleteProduct: { execute: ReturnType<typeof vi.fn> };
  let snackbar: { show: ReturnType<typeof vi.fn> };
  let router: Router;

  const rows = () => element.querySelectorAll('app-product-table tbody tr');
  const dialog = () => element.querySelector('dialog')!;
  const modalButton = (label: string) =>
    [...element.querySelectorAll<HTMLButtonElement>('.modal__actions button')].find(
      (button) => button.textContent?.trim() === label,
    )!;
  const clickMenuItem = (rowIndex: number, label: string) => {
    const row = rows()[rowIndex];
    row.querySelector<HTMLElement>('.menu')!.hidePopover = vi.fn();
    [...row.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')]
      .find((button) => button.textContent?.trim() === label)
      ?.click();
  };

  const create = async () => {
    fixture = TestBed.createComponent(ProductsListPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  };

  beforeEach(async () => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    };

    getProducts = { execute: vi.fn(() => of(products)) };
    deleteProduct = { execute: vi.fn(() => of(undefined)) };
    snackbar = { show: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [ProductsListPage],
      providers: [
        provideRouter([]),
        { provide: GetProductsUseCase, useValue: getProducts },
        { provide: DeleteProductUseCase, useValue: deleteProduct },
        { provide: SnackbarService, useValue: snackbar },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('carga los productos al iniciar y muestra los 5 primeros', async () => {
    await create();
    expect(getProducts.execute).toHaveBeenCalledTimes(1);
    expect(rows()).toHaveLength(5);
    expect(element.querySelector('.card__footer span')?.textContent?.trim()).toBe('5 Resultados');
  });

  it('enlaza el botón «Agregar» con el formulario de registro', async () => {
    await create();
    const link = [...element.querySelectorAll('a')].find(
      (a) => a.textContent?.trim() === 'Agregar',
    );
    expect(link?.getAttribute('href')).toBe('/products/new');
  });

  it('filtra los productos al escribir en el buscador', async () => {
    await create();
    const search = element.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = 'producto 3';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toContain('Producto 3');
    expect(element.querySelector('.card__footer span')?.textContent?.trim()).toBe('1 Resultados');
  });

  it('cambia la cantidad de registros mostrados', async () => {
    await create();
    const select = element.querySelector<HTMLSelectElement>('select')!;
    expect([...select.options].map((option) => option.value)).toEqual(['5', '10', '20']);

    select.value = '10';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(rows()).toHaveLength(7);
  });

  it('muestra el error de carga y permite reintentar', async () => {
    getProducts.execute.mockReturnValue(throwError(() => new Error('Sin conexión')));
    await create();
    expect(element.querySelector('app-error-banner')?.textContent).toContain('Sin conexión');

    getProducts.execute.mockReturnValue(of(products));
    element.querySelector<HTMLButtonElement>('.banner__retry')?.click();
    await fixture.whenStable();

    expect(getProducts.execute).toHaveBeenCalledTimes(2);
    expect(element.querySelector('app-error-banner')).toBeNull();
    expect(rows()).toHaveLength(5);
  });

  it('navega al formulario de edición al elegir «Editar»', async () => {
    await create();
    clickMenuItem(1, 'Editar');
    expect(router.navigate).toHaveBeenCalledWith(['/products', 'edit', 'id-1']);
  });

  describe('eliminación', () => {
    beforeEach(async () => {
      await create();
      clickMenuItem(0, 'Eliminar');
      await fixture.whenStable();
    });

    it('abre el modal de confirmación con el nombre del producto', () => {
      expect(dialog().open).toBe(true);
      expect(element.querySelector('.modal__message')?.textContent?.trim()).toBe(
        '¿Estás seguro de eliminar el producto Producto 0?',
      );
      expect(modalButton('Eliminar')).toBeDefined();
    });

    it('cierra el modal sin eliminar al cancelar', async () => {
      modalButton('Cancelar').click();
      await fixture.whenStable();
      expect(dialog().open).toBe(false);
      expect(deleteProduct.execute).not.toHaveBeenCalled();
    });

    it('elimina el producto al confirmar', async () => {
      modalButton('Eliminar').click();
      await fixture.whenStable();

      expect(deleteProduct.execute).toHaveBeenCalledWith('id-0');
      expect(dialog().open).toBe(false);
      expect(element.textContent).not.toContain('Producto 0');
      expect(snackbar.show).toHaveBeenCalledWith('Producto "Producto 0" eliminado con éxito');
    });

    it('muestra el error en el modal si la eliminación falla', async () => {
      deleteProduct.execute.mockReturnValue(throwError(() => new Error('No se pudo eliminar')));
      modalButton('Eliminar').click();
      await fixture.whenStable();

      expect(dialog().open).toBe(true);
      expect(element.querySelector('.modal__error')?.textContent?.trim()).toBe(
        'No se pudo eliminar',
      );
    });
  });
});

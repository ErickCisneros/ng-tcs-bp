import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import {
  CreateProductUseCase,
  UpdateProductUseCase,
  VerifyProductIdUseCase,
  addOneYear,
  todayIsoDate,
} from '@application';
import { ProductModel } from '@domain';
import { ProductsStore } from '@presentation/products/state/products.store';
import { SnackbarService } from '@presentation/shared/services';
import { Subject, of, throwError } from 'rxjs';
import { ProductFormPage } from './product-form.page';

describe('ProductFormPage', () => {
  const today = todayIsoDate();
  const existing: ProductModel = {
    id: 'trj-crd',
    name: 'Tarjeta de crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    releaseDate: today,
    revisionDate: addOneYear(today),
  };

  let fixture: ComponentFixture<ProductFormPage>;
  let component: ProductFormPage;
  let element: HTMLElement;
  let store: {
    products: ReturnType<typeof signal<ProductModel[]>>;
    loading: ReturnType<typeof signal<boolean>>;
    error: ReturnType<typeof signal<string | null>>;
    load: ReturnType<typeof vi.fn>;
    markAsRecent: ReturnType<typeof vi.fn>;
  };
  let createProduct: { execute: ReturnType<typeof vi.fn> };
  let updateProduct: { execute: ReturnType<typeof vi.fn> };
  let verifyProductId: { execute: ReturnType<typeof vi.fn> };
  let snackbar: { show: ReturnType<typeof vi.fn> };
  let router: Router;

  const form = () => component['form'];
  const input = (id: string) => element.querySelector<HTMLInputElement>(`#${id}`)!;
  const submitButton = () => element.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const fieldErrors = () =>
    [...element.querySelectorAll('.field__error')].map((error) => error.textContent?.trim());

  const setup = async (id: string | null) => {
    await TestBed.configureTestingModule({
      imports: [ProductFormPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
        },
        { provide: ProductsStore, useValue: store },
        { provide: CreateProductUseCase, useValue: createProduct },
        { provide: UpdateProductUseCase, useValue: updateProduct },
        { provide: VerifyProductIdUseCase, useValue: verifyProductId },
        { provide: SnackbarService, useValue: snackbar },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(ProductFormPage);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    await fixture.whenStable();
  };

  const type = async (id: string, value: string) => {
    const field = input(id);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  };

  const fillValidForm = async () => {
    await type('product-id', 'nuevo');
    await type('product-name', 'Cuenta de ahorros');
    await type('product-description', 'Cuenta para ahorrar dinero');
    await type('product-logo', 'https://example.com/cuenta.png');
    await type('product-release', today);
    await vi.waitFor(() => expect(form().pending).toBe(false));
    await fixture.whenStable();
  };

  beforeEach(() => {
    store = {
      products: signal<ProductModel[]>([]),
      loading: signal(false),
      error: signal<string | null>(null),
      load: vi.fn(),
      markAsRecent: vi.fn(),
    };
    createProduct = { execute: vi.fn((product: ProductModel) => of(product)) };
    updateProduct = { execute: vi.fn((product: ProductModel) => of(product)) };
    verifyProductId = { execute: vi.fn(() => of(false)) };
    snackbar = { show: vi.fn() };
  });

  describe('modo registro', () => {
    beforeEach(() => setup(null));

    it('muestra el título y el botón de registro', () => {
      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Formulario de Registro');
      expect(submitButton().textContent?.trim()).toBe('Agregar');
    });

    it('no carga los productos', () => {
      expect(store.load).not.toHaveBeenCalled();
    });

    it('habilita el ID y deshabilita la fecha de revisión', () => {
      expect(input('product-id').disabled).toBe(false);
      expect(input('product-revision').disabled).toBe(true);
    });

    it('limita la fecha de liberación a hoy o después', () => {
      expect(input('product-release').min).toBe(today);
    });

    it('deshabilita el envío mientras el formulario es inválido', () => {
      expect(submitButton().disabled).toBe(true);
    });

    it('calcula la fecha de revisión a partir de la liberación', async () => {
      await type('product-release', '2030-05-10');
      expect(form().controls.revisionDate.value).toBe('2031-05-10');

      await type('product-release', '');
      expect(form().controls.revisionDate.value).toBe('');
    });

    it('no muestra errores hasta que el usuario interactúa con el campo', async () => {
      expect(fieldErrors()).toEqual([]);
      await type('product-name', 'abc');
      expect(fieldErrors()).toEqual(['Mínimo 5 caracteres!']);
    });

    it('muestra el error de un logo inválido', async () => {
      await type('product-logo', 'logo.png');
      expect(fieldErrors()).toEqual(['Ingresa una URL válida (http o https)!']);
    });

    it('muestra el error de un ID que ya existe', async () => {
      verifyProductId.execute.mockReturnValue(of(true));
      await type('product-id', 'trj-crd');
      await vi.waitFor(() => expect(form().controls.id.pending).toBe(false));
      await fixture.whenStable();

      expect(verifyProductId.execute).toHaveBeenCalledWith('trj-crd');
      expect(fieldErrors()).toEqual(['ID no válido! Este ID ya existe.']);
    });

    it('al enviar un formulario inválido marca todos los campos y no guarda', async () => {
      component['submit']();
      await fixture.whenStable();

      expect(createProduct.execute).not.toHaveBeenCalled();
      expect(fieldErrors()).toHaveLength(5);
      expect(fieldErrors().every((error) => error === 'Este campo es requerido!')).toBe(true);
    });

    it('crea el producto, lo marca como reciente, notifica y vuelve al listado', async () => {
      await fillValidForm();
      expect(submitButton().disabled).toBe(false);

      submitButton().click();
      await fixture.whenStable();

      const created = {
        id: 'nuevo',
        name: 'Cuenta de ahorros',
        description: 'Cuenta para ahorrar dinero',
        logo: 'https://example.com/cuenta.png',
        releaseDate: today,
        revisionDate: addOneYear(today),
      };
      expect(createProduct.execute).toHaveBeenCalledWith(created);
      expect(updateProduct.execute).not.toHaveBeenCalled();
      expect(store.markAsRecent).toHaveBeenCalledWith('nuevo');
      expect(snackbar.show).toHaveBeenCalledWith('Producto "Cuenta de ahorros" creado con éxito');
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
    });

    it('deshabilita el envío mientras guarda y no envía dos veces', async () => {
      const response = new Subject<ProductModel>();
      createProduct.execute.mockReturnValue(response);
      await fillValidForm();

      component['submit']();
      component['submit']();
      await fixture.whenStable();
      expect(createProduct.execute).toHaveBeenCalledTimes(1);
      expect(submitButton().disabled).toBe(true);

      response.error(new Error('falló'));
      await fixture.whenStable();
      expect(submitButton().disabled).toBe(false);
    });

    it('muestra el error si no se puede guardar y permanece en la página', async () => {
      createProduct.execute.mockReturnValue(
        throwError(() => new Error('El producto con ID nuevo ya existe')),
      );
      await fillValidForm();

      submitButton().click();
      await fixture.whenStable();

      expect(element.querySelector('.form-card__error')?.textContent?.trim()).toBe(
        'El producto con ID nuevo ya existe',
      );
      expect(router.navigate).not.toHaveBeenCalled();
      expect(snackbar.show).not.toHaveBeenCalled();
    });

    it('«Reiniciar» vacía el formulario y el error de guardado', async () => {
      createProduct.execute.mockReturnValue(throwError(() => new Error('falló')));
      await fillValidForm();
      submitButton().click();
      await fixture.whenStable();

      element.querySelector<HTMLButtonElement>('button[type="button"]')?.click();
      await fixture.whenStable();

      expect(form().getRawValue()).toEqual({
        id: '',
        name: '',
        description: '',
        logo: '',
        releaseDate: '',
        revisionDate: '',
      });
      expect(element.querySelector('.form-card__error')).toBeNull();
      expect(fieldErrors()).toEqual([]);
    });
  });

  describe('modo edición', () => {
    it('muestra el título, el botón de guardado y el ID deshabilitado', async () => {
      store.products.set([existing]);
      await setup('trj-crd');

      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Formulario de Edición');
      expect(submitButton().textContent?.trim()).toBe('Guardar');
      expect(input('product-id').disabled).toBe(true);
    });

    it('rellena el formulario con el producto del store sin volver a cargarlo', async () => {
      store.products.set([existing]);
      await setup('trj-crd');

      expect(store.load).not.toHaveBeenCalled();
      expect(form().getRawValue()).toEqual(existing);
      expect(input('product-name').value).toBe('Tarjeta de crédito');
    });

    it('carga los productos si el store está vacío y rellena el formulario al recibirlos', async () => {
      await setup('trj-crd');
      expect(store.load).toHaveBeenCalledTimes(1);

      store.products.set([existing]);
      await fixture.whenStable();
      expect(form().getRawValue()).toEqual(existing);
    });

    it('no sobrescribe los cambios del usuario si el store se actualiza', async () => {
      store.products.set([existing]);
      await setup('trj-crd');
      await type('product-name', 'Nombre editado');

      store.products.set([{ ...existing, description: 'Otra descripción del producto' }]);
      await fixture.whenStable();
      expect(form().controls.name.value).toBe('Nombre editado');
    });

    it('no verifica la disponibilidad del ID', async () => {
      store.products.set([existing]);
      await setup('trj-crd');
      expect(verifyProductId.execute).not.toHaveBeenCalled();
    });

    it('actualiza el producto y notifica', async () => {
      store.products.set([existing]);
      await setup('trj-crd');
      await type('product-name', 'Tarjeta de crédito Plus');

      submitButton().click();
      await fixture.whenStable();

      expect(updateProduct.execute).toHaveBeenCalledWith({
        ...existing,
        name: 'Tarjeta de crédito Plus',
      });
      expect(createProduct.execute).not.toHaveBeenCalled();
      expect(store.markAsRecent).toHaveBeenCalledWith('trj-crd');
      expect(snackbar.show).toHaveBeenCalledWith(
        'Producto "Tarjeta de crédito Plus" actualizado con éxito',
      );
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
    });

    it('«Reiniciar» restaura los datos del producto', async () => {
      store.products.set([existing]);
      await setup('trj-crd');
      await type('product-name', 'Otro nombre');

      element.querySelector<HTMLButtonElement>('button[type="button"]')?.click();
      await fixture.whenStable();
      expect(form().getRawValue()).toEqual(existing);
    });

    it('indica que el producto no existe cuando no está en el store', async () => {
      store.products.set([{ ...existing, id: 'otro' }]);
      await setup('trj-crd');

      expect(element.querySelector('form')).toBeNull();
      expect(element.querySelector('.form-card--message')?.textContent).toContain(
        'No se encontró el producto solicitado.',
      );
      expect(element.querySelector('.form-card--message a')?.getAttribute('href')).toBe(
        '/products',
      );
    });

    it('no indica que no existe mientras carga', async () => {
      store.loading.set(true);
      await setup('trj-crd');
      expect(element.querySelector('form')).not.toBeNull();
    });

    it('muestra el error de carga y permite reintentar', async () => {
      store.error.set('Sin conexión');
      await setup('trj-crd');

      expect(element.querySelector('app-error-banner')?.textContent).toContain('Sin conexión');
      expect(element.querySelector('form')).not.toBeNull();

      element.querySelector<HTMLButtonElement>('.banner__retry')?.click();
      expect(store.load).toHaveBeenCalledTimes(2);
    });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductModel } from '@domain';
import { ProductTableComponent } from './product-table.component';

describe('ProductTableComponent', () => {
  let component: ProductTableComponent;
  let fixture: ComponentFixture<ProductTableComponent>;
  let element: HTMLElement;

  const products: ProductModel[] = [
    {
      id: 'trj-crd',
      name: 'Tarjeta de crédito',
      description: 'Tarjeta de consumo',
      logo: 'https://example.com/logo.png',
      releaseDate: '2026-01-15',
      revisionDate: '2027-01-15',
    },
    {
      id: 'cta-aho',
      name: 'Cuenta de ahorros',
      description: 'Cuenta para ahorrar',
      logo: '',
      releaseDate: '2026-03-01',
      revisionDate: '2027-03-01',
    },
  ];

  const bodyRows = () => element.querySelectorAll('tbody tr');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTableComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.componentRef.setInput('products', products);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra una fila por producto con sus datos y fechas dd/MM/yyyy', () => {
    expect(bodyRows()).toHaveLength(2);
    const cells = [...bodyRows()[0].querySelectorAll('td')].map((td) => td.textContent?.trim());
    expect(cells.slice(1, 5)).toEqual([
      'Tarjeta de crédito',
      'Tarjeta de consumo',
      '15/01/2026',
      '15/01/2027',
    ]);
  });

  it('muestra el logo de cada producto', () => {
    expect(bodyRows()[0].querySelector('app-logo-avatar img')?.getAttribute('src')).toBe(
      'https://example.com/logo.png',
    );
    expect(bodyRows()[1].querySelector('app-logo-avatar img')).toBeNull();
  });

  it('muestra un mensaje cuando no hay productos', async () => {
    fixture.componentRef.setInput('products', []);
    await fixture.whenStable();
    expect(bodyRows()).toHaveLength(1);
    expect(element.querySelector('.table__empty')?.textContent?.trim()).toBe(
      'No se encontraron productos.',
    );
  });

  it('muestra filas skeleton mientras carga', async () => {
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    expect(bodyRows()).toHaveLength(5);
    expect(element.querySelectorAll('.skeleton')).toHaveLength(30);
    expect(element.querySelector('.table-wrapper')?.getAttribute('aria-busy')).toBe('true');
    expect(element.textContent).not.toContain('Tarjeta de crédito');
  });

  it.each([
    ['Editar', 'edit'],
    ['Eliminar', 'remove'],
  ] as const)('«%s» emite %s con el producto de la fila', (label, output) => {
    const spy = vi.fn();
    component[output].subscribe(spy);

    const row = bodyRows()[1];
    const menu = row.querySelector<HTMLElement>('.menu')!;
    menu.hidePopover = vi.fn();
    [...row.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')]
      .find((button) => button.textContent?.trim() === label)
      ?.click();

    expect(spy).toHaveBeenCalledWith(products[1]);
  });
});

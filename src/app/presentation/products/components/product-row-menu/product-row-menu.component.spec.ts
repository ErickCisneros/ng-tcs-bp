import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductRowMenuComponent } from './product-row-menu.component';

describe('ProductRowMenuComponent', () => {
  let component: ProductRowMenuComponent;
  let fixture: ComponentFixture<ProductRowMenuComponent>;
  let element: HTMLElement;
  let trigger: HTMLButtonElement;
  let menu: HTMLElement;

  const toggle = async (newState: 'open' | 'closed') => {
    menu.dispatchEvent(Object.assign(new Event('toggle'), { newState }));
    await fixture.whenStable();
  };

  const item = (label: string) =>
    [...element.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (button) => button.textContent?.trim() === label,
    )!;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductRowMenuComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductRowMenuComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.componentRef.setInput('productName', 'Tarjeta de crédito');
    await fixture.whenStable();

    trigger = element.querySelector('.kebab')!;
    menu = element.querySelector('.menu')!;
    // jsdom no implementa la API popover.
    menu.hidePopover = vi.fn();
  });

  it('vincula el botón con el menú y describe la acción', () => {
    expect(trigger.getAttribute('aria-label')).toBe('Acciones de Tarjeta de crédito');
    expect(trigger.getAttribute('popovertarget')).toBe(menu.id);
    expect(menu.id).toMatch(/^product-row-menu-\d+$/);
  });

  it('genera un id distinto por instancia', () => {
    const other = TestBed.createComponent(ProductRowMenuComponent);
    other.componentRef.setInput('productName', 'Otro');
    other.detectChanges();
    expect(other.nativeElement.querySelector('.menu').id).not.toBe(menu.id);
  });

  it('refleja el estado del menú en aria-expanded', async () => {
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await toggle('open');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await toggle('closed');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('posiciona el menú bajo el botón al abrirse', async () => {
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      bottom: 100,
      right: 900,
    } as DOMRect);
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000);

    await toggle('open');
    expect(menu.style.top).toBe('104px');
    expect(menu.style.right).toBe('100px');
  });

  it.each([
    ['scroll de la página', () => window.dispatchEvent(new Event('scroll'))],
    ['scroll interno de la tabla', () => document.body.dispatchEvent(new Event('scroll'))],
    ['cambio de tamaño de la ventana', () => window.dispatchEvent(new Event('resize'))],
  ])('cierra el menú abierto ante %s', async (_, dispatch) => {
    await toggle('open');
    dispatch();
    expect(menu.hidePopover).toHaveBeenCalledTimes(1);
  });

  it('no escucha el scroll mientras el menú está cerrado', async () => {
    window.dispatchEvent(new Event('scroll'));
    expect(menu.hidePopover).not.toHaveBeenCalled();

    await toggle('open');
    await toggle('closed');
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    expect(menu.hidePopover).not.toHaveBeenCalled();
  });

  it('deja de escuchar el scroll al destruirse', async () => {
    await toggle('open');
    fixture.destroy();
    window.dispatchEvent(new Event('scroll'));
    expect(menu.hidePopover).not.toHaveBeenCalled();
  });

  it('emite edit y cierra el menú al elegir «Editar»', () => {
    const edit = vi.fn();
    const remove = vi.fn();
    component.edit.subscribe(edit);
    component.remove.subscribe(remove);

    item('Editar').click();
    expect(menu.hidePopover).toHaveBeenCalled();
    expect(edit).toHaveBeenCalledTimes(1);
    expect(remove).not.toHaveBeenCalled();
  });

  it('emite remove y cierra el menú al elegir «Eliminar»', () => {
    const edit = vi.fn();
    const remove = vi.fn();
    component.edit.subscribe(edit);
    component.remove.subscribe(remove);

    item('Eliminar').click();
    expect(menu.hidePopover).toHaveBeenCalled();
    expect(remove).toHaveBeenCalledTimes(1);
    expect(edit).not.toHaveBeenCalled();
  });
});

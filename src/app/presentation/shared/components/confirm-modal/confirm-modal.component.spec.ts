import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { Mock } from 'vitest';
import { ConfirmModalComponent } from './confirm-modal.component';

describe('ConfirmModalComponent', () => {
  let component: ConfirmModalComponent;
  let fixture: ComponentFixture<ConfirmModalComponent>;
  let element: HTMLElement;
  let dialog: HTMLDialogElement;
  let confirmed: Mock<() => void>;
  let cancelled: Mock<() => void>;

  const buttons = () => element.querySelectorAll<HTMLButtonElement>('.modal__actions button');

  beforeEach(async () => {
    // jsdom no implementa showModal/close de <dialog>.
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    };

    await TestBed.configureTestingModule({ imports: [ConfirmModalComponent] }).compileComponents();
    fixture = TestBed.createComponent(ConfirmModalComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.componentRef.setInput('message', '¿Estás seguro?');
    await fixture.whenStable();
    dialog = element.querySelector('dialog')!;

    confirmed = vi.fn<() => void>();
    cancelled = vi.fn<() => void>();
    component.confirmed.subscribe(confirmed);
    component.cancelled.subscribe(cancelled);
  });

  it('está cerrado por defecto', () => {
    expect(dialog.open).toBe(false);
  });

  it('se abre y se cierra según el input open', async () => {
    fixture.componentRef.setInput('open', true);
    await fixture.whenStable();
    expect(dialog.open).toBe(true);

    fixture.componentRef.setInput('open', false);
    await fixture.whenStable();
    expect(dialog.open).toBe(false);
  });

  it('muestra el mensaje y las etiquetas por defecto', () => {
    expect(element.querySelector('.modal__message')?.textContent?.trim()).toBe('¿Estás seguro?');
    expect([...buttons()].map((b) => b.textContent?.trim())).toEqual(['Cancelar', 'Confirmar']);
  });

  it('usa etiquetas personalizadas', async () => {
    fixture.componentRef.setInput('confirmLabel', 'Eliminar');
    fixture.componentRef.setInput('cancelLabel', 'Volver');
    await fixture.whenStable();
    expect([...buttons()].map((b) => b.textContent?.trim())).toEqual(['Volver', 'Eliminar']);
  });

  it('traduce el mensaje con sus parámetros y las etiquetas dadas como claves', async () => {
    fixture.componentRef.setInput('message', 'products.list.deleteConfirm');
    fixture.componentRef.setInput('messageParams', { name: 'Cuenta' });
    fixture.componentRef.setInput('confirmLabel', 'products.list.delete');
    await fixture.whenStable();
    expect(element.querySelector('.modal__message')?.textContent?.trim()).toBe(
      '¿Estás seguro de eliminar el producto Cuenta?',
    );
    expect([...buttons()].map((b) => b.textContent?.trim())).toEqual(['Cancelar', 'Eliminar']);
  });

  it('muestra el mensaje de error', async () => {
    expect(element.querySelector('.modal__error')).toBeNull();
    fixture.componentRef.setInput('errorMessage', 'No se pudo eliminar');
    await fixture.whenStable();
    expect(element.querySelector('.modal__error')?.textContent?.trim()).toBe('No se pudo eliminar');
  });

  it('emite confirmed al confirmar', () => {
    buttons()[1].click();
    expect(confirmed).toHaveBeenCalledTimes(1);
  });

  it('emite cancelled al cancelar', () => {
    buttons()[0].click();
    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  it('emite cancelled al hacer clic en el fondo, pero no en el contenido', () => {
    element.querySelector<HTMLElement>('.modal__body')?.click();
    expect(cancelled).not.toHaveBeenCalled();
    dialog.click();
    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  it('intercepta la cancelación nativa (Escape)', () => {
    const event = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  it('cancela al pulsar Escape', () => {
    const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    dialog.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  describe('mientras está ocupado', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('busy', true);
      await fixture.whenStable();
    });

    it('deshabilita los botones', () => {
      expect([...buttons()].every((button) => button.disabled)).toBe(true);
    });

    it('no permite cancelar', () => {
      dialog.click();
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
      expect(cancelled).not.toHaveBeenCalled();
    });
  });
});

import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslatableMessage } from '../../i18n';
import { FormFieldComponent } from './form-field.component';

@Component({
  imports: [FormFieldComponent],
  template: `
    <app-form-field
      label="products.form.name"
      controlId="product-name"
      [error]="error()"
    >
      <input id="product-name" />
    </app-form-field>
  `,
})
class HostComponent {
  readonly error = signal<TranslatableMessage | null>(null);
}

describe('FormFieldComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('muestra la etiqueta traducida y asociada al control', () => {
    const label = element.querySelector('label');
    expect(label?.textContent?.trim()).toBe('Nombre');
    expect(label?.getAttribute('for')).toBe('product-name');
  });

  it('proyecta el control', () => {
    expect(element.querySelector('.field input#product-name')).not.toBeNull();
  });

  it('no muestra error cuando es null', () => {
    expect(element.querySelector('.field__error')).toBeNull();
  });

  it('muestra el mensaje de error traducido como alerta', async () => {
    fixture.componentInstance.error.set({ key: 'errors.field.required' });
    await fixture.whenStable();
    const error = element.querySelector('.field__error');
    expect(error?.textContent?.trim()).toBe('Este campo es requerido!');
    expect(error?.getAttribute('role')).toBe('alert');
  });

  it('interpola los parámetros del mensaje de error', async () => {
    fixture.componentInstance.error.set({
      key: 'errors.field.minlength',
      params: { requiredLength: 3 },
    });
    await fixture.whenStable();
    expect(element.querySelector('.field__error')?.textContent?.trim()).toBe(
      'Mínimo 3 caracteres!',
    );
  });
});

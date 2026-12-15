import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormFieldComponent } from './form-field.component';

@Component({
  imports: [FormFieldComponent],
  template: `
    <app-form-field
      label="Nombre"
      controlId="product-name"
      [error]="error()"
    >
      <input id="product-name" />
    </app-form-field>
  `,
})
class HostComponent {
  readonly error = signal<string | null>(null);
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

  it('muestra la etiqueta asociada al control', () => {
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

  it('muestra el mensaje de error como alerta', async () => {
    fixture.componentInstance.error.set('Este campo es requerido!');
    await fixture.whenStable();
    const error = element.querySelector('.field__error');
    expect(error?.textContent?.trim()).toBe('Este campo es requerido!');
    expect(error?.getAttribute('role')).toBe('alert');
  });
});

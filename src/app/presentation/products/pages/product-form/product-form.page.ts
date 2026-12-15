import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  CreateProductUseCase,
  UpdateProductUseCase,
  VerifyProductIdUseCase,
  addOneYear,
  todayIsoDate,
} from '@application';
import { ProductsStore } from '@presentation/products/state/products.store';
import { ErrorBanner } from '@presentation/shared/components/error-banner/error-banner';
import { FormFieldComponent } from '@presentation/shared/components/form-field/form-field.component';
import { SnackbarService } from '@presentation/shared/services';
import { finalize } from 'rxjs';
import {
  PRODUCT_FIELD_VALIDATORS,
  productIdAvailableValidator,
  resolveFieldError,
} from '../../validators';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink, ErrorBanner, FormFieldComponent],
  templateUrl: './product-form.page.html',
  styleUrl: './product-form.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormPage implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly createProduct = inject(CreateProductUseCase);
  private readonly updateProduct = inject(UpdateProductUseCase);
  private readonly verifyProductId = inject(VerifyProductIdUseCase);
  private readonly snackbar = inject(SnackbarService);
  protected readonly store = inject(ProductsStore);

  private readonly productId = this.route.snapshot.paramMap.get('id');
  protected readonly isEdit = this.productId !== null;
  protected readonly title = this.isEdit ? 'Formulario de Edición' : 'Formulario de Registro';
  protected readonly submitLabel = this.isEdit ? 'Guardar' : 'Agregar';
  protected readonly today = todayIsoDate();

  protected readonly saving = signal(false);
  protected readonly submitError = signal<string | null>(null);

  private readonly productToEdit = computed(() =>
    this.isEdit ? this.store.products().find(({ id }) => id === this.productId) : undefined,
  );

  protected readonly notFound = computed(
    () => this.isEdit && !this.store.loading() && !this.store.error() && !this.productToEdit(),
  );

  protected readonly form = this.fb.group({
    id: this.fb.control(
      { value: '', disabled: this.isEdit },
      {
        validators: PRODUCT_FIELD_VALIDATORS.id,
        asyncValidators: [productIdAvailableValidator(this.verifyProductId)],
      },
    ),
    name: this.fb.control('', PRODUCT_FIELD_VALIDATORS.name),
    description: this.fb.control('', PRODUCT_FIELD_VALIDATORS.description),
    logo: this.fb.control('', PRODUCT_FIELD_VALIDATORS.logo),
    releaseDate: this.fb.control('', PRODUCT_FIELD_VALIDATORS.releaseDate),
    revisionDate: this.fb.control({ value: '', disabled: true }),
  });

  private patched = false;

  private readonly patchWhenProductIsAvailable = effect(() => {
    const product = this.productToEdit();
    if (product && !this.patched) {
      this.patched = true;
      untracked(() => this.form.reset(product));
    }
  });

  private readonly syncRevisionDate = this.form.controls.releaseDate.valueChanges
    .pipe(takeUntilDestroyed())
    .subscribe((release) =>
      this.form.controls.revisionDate.setValue(release ? addOneYear(release) : ''),
    );

  ngOnInit(): void {
    if (this.isEdit && this.store.products().length === 0) {
      this.store.load();
    }
  }

  protected errorOf(control: AbstractControl): string | null {
    return control.touched || control.dirty ? resolveFieldError(control.errors) : null;
  }

  protected reset(): void {
    this.submitError.set(null);
    this.form.reset(this.productToEdit());
  }

  protected submit(): void {
    if (this.form.invalid || this.form.pending || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const product = this.form.getRawValue();
    const request$ = this.isEdit
      ? this.updateProduct.execute(product)
      : this.createProduct.execute(product);
    const successMessage = this.isEdit
      ? `Producto "${product.name}" actualizado con éxito`
      : `Producto "${product.name}" creado con éxito`;

    this.saving.set(true);
    this.submitError.set(null);

    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.store.markAsRecent(product.id);
        this.snackbar.show(successMessage);
        this.router.navigate(['/products']);
      },
      error: (error: Error) => this.submitError.set(error.message),
    });
  }
}

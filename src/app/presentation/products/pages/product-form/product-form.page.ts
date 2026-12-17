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
import { TranslatePipe } from '@ngx-translate/core';
import {
  ErrorBannerComponent,
  FormFieldComponent,
  SnackbarService,
  TranslatableMessage,
} from '@presentation/shared';
import { finalize } from 'rxjs';
import { ProductsStore } from '../../state';
import {
  PRODUCT_FIELD_VALIDATORS,
  productIdAvailableValidator,
  resolveFieldError,
} from '../../validators';

/**
 * Página de formulario para registrar o editar un producto.
 *
 * @remarks
 * Funciona en modo edición cuando la ruta incluye el parámetro `id` (`/products/edit/:id`);
 * en ese caso el campo `id` queda deshabilitado y el formulario se rellena con el producto
 * del {@link ProductsStore}. La fecha de revisión se calcula automáticamente como un año
 * después de la fecha de liberación.
 */
@Component({
  selector: 'app-product-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    ErrorBannerComponent,
    FormFieldComponent,
  ],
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
  /** Store compartido de productos. */
  protected readonly store = inject(ProductsStore);

  /** Identificador recibido por la ruta, o `null` en modo registro. */
  private readonly productId = this.route.snapshot.paramMap.get('id');
  /** `true` si la página está en modo edición. */
  protected readonly isEdit = this.productId !== null;
  /** Clave de traducción del título de la página según el modo. */
  protected readonly title = this.isEdit ? 'products.form.editTitle' : 'products.form.createTitle';
  /** Clave de traducción del botón de envío según el modo. */
  protected readonly submitLabel = this.isEdit ? 'products.form.save' : 'products.form.create';
  /** Fecha de hoy (`yyyy-MM-dd`), usada como mínimo del selector de fecha. */
  protected readonly today = todayIsoDate();

  /** Indica si hay un guardado en curso. */
  protected readonly saving = signal(false);
  /** Clave de traducción del último error de guardado, o `null`. */
  protected readonly submitError = signal<string | null>(null);

  /** Producto a editar, buscado en el store por `productId`. */
  private readonly productToEdit = computed(() =>
    this.isEdit ? this.store.products().find(({ id }) => id === this.productId) : undefined,
  );

  /** `true` si, en modo edición y con los datos ya cargados, el producto no existe. */
  protected readonly notFound = computed(
    () => this.isEdit && !this.store.loading() && !this.store.error() && !this.productToEdit(),
  );

  /** Formulario reactivo del producto con sus validadores síncronos y asíncronos. */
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

  /** Evita rellenar el formulario más de una vez. */
  private patched = false;

  /** Rellena el formulario en cuanto el producto a editar está disponible. */
  private readonly patchWhenProductIsAvailable = effect(() => {
    const product = this.productToEdit();
    if (product && !this.patched) {
      this.patched = true;
      untracked(() => this.form.reset(product));
    }
  });

  /** Recalcula la fecha de revisión cada vez que cambia la fecha de liberación. */
  private readonly syncRevisionDate = this.form.controls.releaseDate.valueChanges
    .pipe(takeUntilDestroyed())
    .subscribe((release) =>
      this.form.controls.revisionDate.setValue(release ? addOneYear(release) : ''),
    );

  /** Carga los productos si se entra directamente en modo edición con el store vacío. */
  ngOnInit(): void {
    if (this.isEdit && this.store.products().length === 0) {
      this.store.load();
    }
  }

  /**
   * Obtiene el mensaje de error de un control, solo si el usuario ya interactuó con él.
   *
   * @param control - Control del formulario.
   * @returns Mensaje de error a traducir y mostrar, o `null`.
   */
  protected errorOf(control: AbstractControl): TranslatableMessage | null {
    return control.touched || control.dirty ? resolveFieldError(control.errors) : null;
  }

  /** Restablece el formulario a su estado inicial (o al producto en edición) y limpia el error. */
  protected reset(): void {
    this.submitError.set(null);
    this.form.reset(this.productToEdit());
  }

  /**
   * Envía el formulario para crear o actualizar el producto.
   *
   * @remarks
   * Si el formulario es inválido, está pendiente de validación o ya se está guardando, marca
   * todos los campos como tocados y no envía. Si tiene éxito, marca el producto como reciente,
   * muestra una notificación y vuelve al listado; si falla, muestra el error en la página.
   */
  protected submit(): void {
    if (this.form.invalid || this.form.pending || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const product = this.form.getRawValue();
    const request$ = this.isEdit
      ? this.updateProduct.execute(product)
      : this.createProduct.execute(product);
    const successMessage = this.isEdit ? 'products.messages.updated' : 'products.messages.created';

    this.saving.set(true);
    this.submitError.set(null);

    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.store.markAsRecent(product.id);
        this.snackbar.show(successMessage, { name: product.name });
        this.router.navigate(['/products']);
      },
      error: (error: Error) => this.submitError.set(error.message),
    });
  }
}

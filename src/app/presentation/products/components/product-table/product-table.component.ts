import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ProductModel } from '@domain';
import { TranslatePipe } from '@ngx-translate/core';
import { LogoAvatarComponent } from '@presentation/shared';
import { ProductRowMenuComponent } from '../product-row-menu';

/** Tabla de productos financieros con estado de carga (skeleton) y menú de acciones por fila. */
@Component({
  selector: 'app-product-table',
  imports: [DatePipe, TranslatePipe, LogoAvatarComponent, ProductRowMenuComponent],
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductTableComponent {
  /** Productos a mostrar. */
  readonly products = input.required<readonly ProductModel[]>();
  /** Si es `true`, muestra filas skeleton en lugar de los productos. */
  readonly loading = input(false);

  /** Se emite con el producto cuya edición se solicita. */
  readonly edit = output<ProductModel>();
  /** Se emite con el producto cuya eliminación se solicita. */
  readonly remove = output<ProductModel>();

  /** Filas de relleno del estado de carga. */
  protected readonly skeletonRows = [1, 2, 3, 4, 5];
  /** Celdas de relleno por fila del estado de carga. */
  protected readonly skeletonCells = [1, 2, 3, 4, 5];
}

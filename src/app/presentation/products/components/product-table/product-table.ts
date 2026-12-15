import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ProductModel } from '@domain';
import { LogoAvatar } from '@presentation/shared/components/logo-avatar/logo-avatar';
import { ProductRowMenuComponent } from '../product-row-menu/product-row-menu.component';

@Component({
  selector: 'app-product-table',
  imports: [DatePipe, LogoAvatar, ProductRowMenuComponent],
  templateUrl: './product-table.html',
  styleUrl: './product-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductTableComponent {
  readonly products = input.required<readonly ProductModel[]>();
  readonly loading = input(false);

  readonly edit = output<ProductModel>();
  readonly remove = output<ProductModel>();

  protected readonly skeletonRows = [1, 2, 3, 4, 5];
  protected readonly skeletonCells = [1, 2, 3, 4, 5];
}

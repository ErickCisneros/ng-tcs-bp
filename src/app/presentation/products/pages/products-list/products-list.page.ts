import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProductModel } from '@domain';
import { ProductTableComponent } from '@presentation/products/components/product-table/product-table';
import { PAGE_SIZE_OPTIONS, ProductsStore } from '@presentation/products/state/products.store';
import { ConfirmModalComponent } from '@presentation/shared/components/confirm-modal/confirm-modal.component';
import { ErrorBanner } from '@presentation/shared/components/error-banner/error-banner';

@Component({
  selector: 'app-products-list',
  imports: [RouterLink, ErrorBanner, ConfirmModalComponent, ProductTableComponent],
  templateUrl: './products-list.page.html',
  styleUrl: './products-list.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsListPage implements OnInit {
  protected readonly store = inject(ProductsStore);
  private readonly router = inject(Router);

  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  protected readonly deleteMessage = computed(
    () => `¿Estás seguro de eliminar el producto ${this.store.pendingDeletion()?.name ?? ''}?`,
  );

  ngOnInit(): void {
    this.store.load();
  }

  protected onSearch(event: Event): void {
    this.store.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected onPageSizeChange(event: Event): void {
    this.store.pageSize.set(Number((event.target as HTMLSelectElement).value));
  }

  protected onEdit(product: ProductModel): void {
    this.router.navigate(['/products', 'edit', product.id]);
  }
}

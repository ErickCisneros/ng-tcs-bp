import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

let nextMenuId = 0;

@Component({
  selector: 'app-product-row-menu',
  templateUrl: './product-row-menu.component.html',
  styleUrl: './product-row-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductRowMenuComponent {
  readonly productName = input.required<string>();

  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly menuId = `product-row-menu-${nextMenuId++}`;
  protected readonly expanded = signal(false);

  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');

  protected onToggle(event: Event): void {
    const isOpen = (event as ToggleEvent).newState === 'open';
    this.expanded.set(isOpen);
    if (isOpen) {
      this.positionMenu();
    }
  }

  protected select(action: 'edit' | 'remove'): void {
    this.menu().nativeElement.hidePopover();
    if (action === 'edit') {
      this.edit.emit();
    } else {
      this.remove.emit();
    }
  }

  private positionMenu(): void {
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    const menu = this.menu().nativeElement;
    menu.style.top = `${rect.bottom + 4}px`;
    menu.style.right = `${document.documentElement.clientWidth - rect.right}px`;
  }
}

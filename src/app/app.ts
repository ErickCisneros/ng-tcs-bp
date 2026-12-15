import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '@presentation/layout/header/header';
import { SnackbarComponent } from '@presentation/shared/components/snackbar/snackbar.component';

@Component({
  imports: [RouterOutlet, HeaderComponent, SnackbarComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('ng-tcs-bp');
}

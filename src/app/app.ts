import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthStateService } from './core/services/auth/auth-state.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('SMART CITY SURVEILLANCE');
  protected readonly currentYear = new Date().getFullYear();

  private authState = inject(AuthStateService);

  readonly user = this.authState.user;
  readonly isAuthenticated = this.authState.isAuthenticated;
  readonly isOperator = this.authState.isOperator;
  readonly isSecurityGuard = this.authState.isSecurityGuard;

  logout() { this.authState.logout(); }
}

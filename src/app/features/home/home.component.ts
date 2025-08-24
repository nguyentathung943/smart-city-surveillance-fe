import { Component, inject } from '@angular/core';
import { AuthStateService } from '../../core/services/auth/auth-state.service';

@Component({
  standalone: true,
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  private authState = inject(AuthStateService);

  readonly user = this.authState.user;
  readonly isAuthenticated = this.authState.isAuthenticated;

  get staffName(): string {
    return this.user()?.staffName ?? "";
  }
}

import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth/auth.service';
import { AuthStateService } from '../../core/services/auth/auth-state.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private authState = inject(AuthStateService);

  loading = signal(false);
  errorMsg = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    staffNumber: ['', [Validators.required, Validators.minLength(3)]]
  });

  get staffNumberCtrl() { return this.form.get('staffNumber'); }

  ngOnInit() {
    if (this.authState.isAuthenticated()) {
      this.router.navigateByUrl('/');
    }
  }
  
  async onSubmit() {
    if (this.loading()) return;
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading.set(true);
    this.errorMsg.set(null);

    try {
      await this.auth.login(this.form.value.staffNumber!);
      this.router.navigateByUrl('/');
    } catch (e: any) {
      this.errorMsg.set(e?.message ?? 'Login failed.');
    } finally {
      this.loading.set(false);
    }
  }
}

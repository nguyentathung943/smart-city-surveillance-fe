import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';

import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth/auth.service';
import { AuthStateService } from '../../core/services/auth/auth-state.service';
import { signal } from '@angular/core';

/* ----------------------------- Mocks ----------------------------- */
class MockAuthService {
  login = jasmine.createSpy('login').and.resolveTo(void 0);
}
class MockAuthStateService {
  isAuthenticated = signal(false);
}

/* ------------------------------ Tests ---------------------------- */
describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let auth: MockAuthService;
  let authState: MockAuthStateService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useClass: MockAuthService },
        { provide: AuthStateService, useClass: MockAuthStateService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    auth = TestBed.inject(AuthService) as unknown as MockAuthService;
    authState = TestBed.inject(AuthStateService) as unknown as MockAuthStateService;
    router = TestBed.inject(Router);
  });

  function setInput(selector: string, value: string) {
    const input: HTMLInputElement = fixture.debugElement.query(By.css(selector)).nativeElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('redirects immediately on init if already authenticated', () => {
    // Arrange
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    authState.isAuthenticated.set(true);

    // Act
    fixture.detectChanges();

    // Assert
    expect(navSpy).toHaveBeenCalledOnceWith('/');
  });

  it('shows required error after submit when field is empty', () => {
    // Arrange
    fixture.detectChanges();

    // Act
    const form = fixture.debugElement.query(By.css('form')).nativeElement as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    // Assert
    const err = fixture.debugElement.query(By.css('.invalid-feedback'));
    expect(err.nativeElement.textContent).toContain('Staff Number is required.');
  });

  it('shows minlength error when value is shorter than 3', () => {
    // Arrange
    fixture.detectChanges();
    setInput('#staffNumber', 'ab');

    // Act
    component.form.markAllAsTouched();
    fixture.detectChanges();

    // Assert
    const msgs = fixture.debugElement.queryAll(By.css('.invalid-feedback'));
    expect(msgs.some(m => m.nativeElement.textContent.includes('Minimum 3 characters.'))).toBeTrue();
  });

  it('submits successfully: calls auth.login and navigates to "/"', async () => {
    // Arrange
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();
    setInput('#staffNumber', 'SC123');

    // Act
    await component.onSubmit();
    fixture.detectChanges();

    // Assert
    expect(auth.login).toHaveBeenCalledOnceWith('SC123');
    expect(navSpy).toHaveBeenCalledOnceWith('/');
    expect(component.loading()).toBeFalse();
    expect(component.errorMsg()).toBeNull();
  });

  it('shows error message when login fails', async () => {
    // Arrange
    auth.login.and.rejectWith(new Error('Bad credentials'));
    fixture.detectChanges();
    setInput('#staffNumber', 'SC123');

    // Act
    await component.onSubmit();
    fixture.detectChanges();

    // Assert
    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'));
    expect(alert).toBeTruthy();
    expect(alert.nativeElement.textContent).toContain('Bad credentials');
    expect(component.loading()).toBeFalse();
  });

  it('disables button and shows "Signing in…" while loading', async () => {
    // Arrange
    let resolveLogin!: () => void;
    auth.login.and.returnValue(new Promise<void>(res => (resolveLogin = res)));
    fixture.detectChanges();
    setInput('#staffNumber', 'SC999');

    // Act: submit (enters loading state)
    void component.onSubmit();
    fixture.detectChanges();

    // Assert (loading state)
    const btn: HTMLButtonElement = fixture.debugElement.query(By.css('button[type="submit"]')).nativeElement;
    expect(btn.disabled).toBeTrue();
    expect(btn.textContent?.trim()).toBe('Signing in…');

    // Finish the pending login
    resolveLogin();
    await fixture.whenStable();
    fixture.detectChanges();

    // Back to normal
    expect(btn.disabled).toBeFalse();
    expect(btn.textContent?.trim()).toBe('Login');
  });

  it('pressing Enter in input triggers submit', async () => {
    // Arrange
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();
    setInput('#staffNumber', 'SC777');

    // Act
    const input: HTMLInputElement = fixture.debugElement.query(By.css('#staffNumber')).nativeElement;
    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
    fixture.detectChanges();
    await fixture.whenStable();

    // Assert
    expect(auth.login).toHaveBeenCalledOnceWith('SC777');
    expect(navSpy).toHaveBeenCalledOnceWith('/');
  });
});

import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { HomeComponent } from './home.component';
import { AuthStateService } from '../../core/services/auth/auth-state.service';

type TestUser = { staffName: string };
class MockAuthStateService {
  user = signal<TestUser | null>(null);
  isAuthenticated = signal(false);
  setUser(u: TestUser | null) { this.user.set(u); }
  setAuth(v: boolean) { this.isAuthenticated.set(v); }
}

describe('HomeComponent', () => {
  let fixture: any;
  let component: HomeComponent;
  let auth: MockAuthStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: AuthStateService, useClass: MockAuthStateService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    auth = TestBed.inject(AuthStateService) as unknown as MockAuthStateService;
  });

  it('should render welcome + login prompt when NOT authenticated', () => {
    // Arrange
    auth.setAuth(false);

    // Act
    fixture.detectChanges();

    // Assert
    const root = fixture.debugElement.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Welcome to');
    expect(root.textContent).toContain('Smart City Surveillance');
    expect(root.textContent).toContain('Please log in to continue');
  });

  it('should render greeting with staffName when authenticated', () => {
    // Arrange
    auth.setUser({ staffName: 'Alice' });
    auth.setAuth(true);

    // Act
    fixture.detectChanges();

    // Assert
    const h1 = fixture.debugElement.query(By.css('h1')).nativeElement as HTMLHeadingElement;
    expect(h1.textContent).toContain('Hello,');
    expect(h1.textContent).toContain('Alice');
    const root = fixture.debugElement.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Welcome back!');
  });

  it('staffName getter returns empty string when user is null', () => {
    // Arrange
    auth.setUser(null);
    auth.setAuth(true);

    // Act
    fixture.detectChanges();
    const name = component.staffName;

    // Assert
    expect(name).toBe('');
  });

  it('staffName getter returns user.staffName when present', () => {
    // Arrange
    auth.setUser({ staffName: 'Bob' });
    auth.setAuth(true);

    // Act
    fixture.detectChanges();
    const name = component.staffName;

    // Assert
    expect(name).toBe('Bob');
  });

  it('updates view when signals change after initial render', () => {
    // Arrange
    auth.setAuth(false);
    fixture.detectChanges();
    let root = fixture.debugElement.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Please log in');

    // Act
    auth.setUser({ staffName: 'Carol' });
    auth.setAuth(true);
    fixture.detectChanges();

    // Assert
    root = fixture.debugElement.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Hello,');
    expect(root.textContent).toContain('Carol');
    expect(root.textContent).toContain('Welcome back!');
  });
});

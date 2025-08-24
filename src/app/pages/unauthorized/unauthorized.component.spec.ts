import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, RouterLink } from '@angular/router';

import { UnauthorizedComponent } from './unauthorized.component';

describe('UnauthorizedComponent', () => {
  let fixture: ComponentFixture<UnauthorizedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnauthorizedComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(UnauthorizedComponent);
  });

  it('renders the headline and messages', () => {
    // Arrange

    // Act
    fixture.detectChanges();

    // Assert
    const root = fixture.debugElement.nativeElement as HTMLElement;
    expect(root.querySelector('.icon')?.textContent?.trim()).toBe('🚫');
    expect(root.querySelector('h1')?.textContent).toContain('Access Denied');
    expect(root.textContent).toContain('You do not have permission to view this page.');
    expect(root.textContent).toContain('Please contact your system administrator');
  });

  it('has a link back to home (routerLink="/")', () => {
    fixture.detectChanges();
    const link = fixture.debugElement.query(By.css('a[routerLink="/"]'));
    expect(link).toBeTruthy();
  });
});

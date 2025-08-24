import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import Hls, { ErrorData } from 'hls.js';

import { HlsPlayerComponent } from './hls-stream.component';
import { AuthStateService } from '../../core/services/auth/auth-state.service';
import { StreamingService } from '../../core/services/streaming/streaming.service';
import { AppRoles } from '../../core/models/enum';

/* ---------- Stub child: ReportIncidentModal (standalone) ---------- */
@Component({
  standalone: true,
  selector: 'app-report-incident-modal',
  template: `<div class="stub-modal" *ngIf="isOpen">Modal for #{{ cameraId }}</div>`,
})
class ReportIncidentModalStubComponent {
  @Input() isOpen = false;
  @Input() cameraId?: number;
  @Output() closed = new EventEmitter<{ success: boolean }>();
}

/* ---------- Mocks ---------- */
type TestUser = { staffName: string; staffNo: string; role: AppRoles };

class MockAuthStateService {
  user = signal<TestUser | null>(null);
  isAuthenticated = signal(false);
  isOperator = signal(false);
  isSecurityGuard = signal(false);

  getToken = jasmine.createSpy('getToken').and.returnValue('fake-token');

  setAuth(isAuth: boolean): void {
    this.isAuthenticated.set(isAuth);
  }

  setRole(role: AppRoles | null): void {
    this.isOperator.set(role === AppRoles.Operator);
    this.isSecurityGuard.set(role === AppRoles.SecurityGuard);

    if (role) {
      this.user.set({
        staffName: role === AppRoles.Operator ? 'Op' : 'Guard',
        staffNo: 'S001',
        role,
      });
    } else {
      this.user.set(null);
    }
  }
}

class MockStreamingService {
  getStreamingUrl(cameraId: number): string {
    return `https://example.test/cam/${cameraId}/index.m3u8`;
  }
  parseErrorData(data: ErrorData): string {
    return data?.details ?? 'Playback error';
  }
}

/* ---------- Tests ---------- */
describe('HlsPlayerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HlsPlayerComponent,              
        ReportIncidentModalStubComponent,
      ],
      providers: [
        MockAuthStateService,
        { provide: AuthStateService, useExisting: MockAuthStateService },

        { provide: StreamingService, useClass: MockStreamingService },
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('renders loading overlay initially', () => {
    // Arrange
    const fixture: ComponentFixture<HlsPlayerComponent> = TestBed.createComponent(HlsPlayerComponent);
    const auth = TestBed.inject(MockAuthStateService);
    auth.setAuth(true);
    auth.setRole(AppRoles.Operator);
    fixture.componentInstance.cameraId = 123;
    spyOn(Hls, 'isSupported').and.returnValue(false);

    // Act
    fixture.detectChanges();
    fixture.componentInstance.ngAfterViewInit();

    // Assert
    const overlay = fixture.debugElement.query(By.css('.overlay .spinner'));
    expect(overlay).toBeTruthy();
  });

  it('shows "Report Incident" button for Operator and no error', () => {
    // Arrange
    const fixture: ComponentFixture<HlsPlayerComponent> = TestBed.createComponent(HlsPlayerComponent);
    const component = fixture.componentInstance;
    const auth = TestBed.inject(MockAuthStateService);
    auth.setAuth(true);
    auth.setRole(AppRoles.Operator);
    component.cameraId = 456;
    spyOn(Hls, 'isSupported').and.returnValue(false);

    // Act
    fixture.detectChanges();
    component.ngAfterViewInit();

    // Assert
    const btn = fixture.debugElement.query(By.css('button.btn.btn-primary'));
    expect(btn).toBeTruthy();
  });

  it('hides Report button and shows error alert when errorMessage is set', () => {
    // Arrange
    const fixture: ComponentFixture<HlsPlayerComponent> = TestBed.createComponent(HlsPlayerComponent);
    const component = fixture.componentInstance;
    const auth = TestBed.inject(MockAuthStateService);
    auth.setAuth(true);
    auth.setRole(AppRoles.Operator);
    component.cameraId = 999;
    spyOn(Hls, 'isSupported').and.returnValue(false);

    // Act
    component.errorMessage.set('Unable to connect to camera');
    fixture.detectChanges();

    // Assert
    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'));
    expect(alert.nativeElement.textContent).toContain('Unable to connect to camera');
    const reportBtn = fixture.debugElement.query(By.css('button.btn.btn-primary'));
    expect(reportBtn).toBeNull();
  });

  it('clicking "Report Incident" opens the modal', () => {
    // Arrange
    const fixture: ComponentFixture<HlsPlayerComponent> = TestBed.createComponent(HlsPlayerComponent);
    const component = fixture.componentInstance;
    const auth = TestBed.inject(MockAuthStateService);
    auth.setAuth(true);
    auth.setRole(AppRoles.Operator);
    component.cameraId = 321;
    spyOn(Hls, 'isSupported').and.returnValue(false);
    fixture.detectChanges();

    // Act
    const btn = fixture.debugElement.query(By.css('button.btn.btn-primary'));
    btn.nativeElement.click();
    fixture.detectChanges();

    // Assert
    expect(component.isShowReportIncidentPopup()).toBeTrue();
  });

  it('loading overlay hides when isLoading becomes false', () => {
    // Arrange
    const fixture: ComponentFixture<HlsPlayerComponent> = TestBed.createComponent(HlsPlayerComponent);
    const component = fixture.componentInstance;
    const auth = TestBed.inject(MockAuthStateService);
    auth.setAuth(true);
    auth.setRole(AppRoles.Operator);
    component.cameraId = 101;
    spyOn(Hls, 'isSupported').and.returnValue(false);
    fixture.detectChanges();

    // Act
    component.isLoading.set(false);
    fixture.detectChanges();

    // Assert
    const overlay = fixture.debugElement.query(By.css('.overlay'));
    expect(overlay).toBeNull();
  });

  it('cleans up on destroy', () => {
    // Arrange
    const fixture: ComponentFixture<HlsPlayerComponent> = TestBed.createComponent(HlsPlayerComponent);
    const component = fixture.componentInstance;
    const removeSpy = jasmine.createSpy('remove');
    (component as unknown as { onVis?: () => void }).onVis = removeSpy;

    // Act
    component.ngOnDestroy();

    // Assert
    expect(removeSpy).toHaveBeenCalledTimes(1);
  });
});

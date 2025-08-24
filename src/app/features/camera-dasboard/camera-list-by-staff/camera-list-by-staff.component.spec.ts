import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { CameraListByStaffComponent } from './camera-list-by-staff.component';
import type { Camera } from '../../../core/services/camera/camera.types';
import { CameraService } from '../../../core/services/camera/camera.service';
import { AuthStateService } from '../../../core/services/auth/auth-state.service';
import { signal } from '@angular/core';

/* -------------------- Stub child: <app-camera-grid> -------------------- */
@Component({
  standalone: true,
  selector: 'app-camera-grid',
  template: `<div class="camera-grid-stub">count: {{ cameras?.length ?? 0 }}</div>`,
})
class CameraGridStubComponent {
  @Input() cameras: Camera[] = [];
}

/* ------------------------------ Test doubles ----------------------------- */
class MockCameraService {
  getListAssignedCameras: () => Promise<Camera[] | null> = async () => [];
}

type TestUser = { staffName: string };
class MockAuthStateService {
  user = signal<TestUser | null>(null);
  setUser(u: TestUser | null): void { this.user.set(u); }
}

/* ------------------------------ Test helpers ----------------------------- */
function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e?: unknown) => void;
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

/* --------------------------------- Tests --------------------------------- */
describe('CameraListByStaffComponent', () => {
  let fixture: ComponentFixture<CameraListByStaffComponent>;
  let component: CameraListByStaffComponent;
  let camSvc: MockCameraService;
  let auth: MockAuthStateService;

  beforeEach(async () => {
    TestBed.overrideComponent(CameraListByStaffComponent, {
      set: { imports: [CameraGridStubComponent] },
    });

    await TestBed.configureTestingModule({
      imports: [CameraListByStaffComponent, CameraGridStubComponent],
      providers: [
        MockCameraService,
        { provide: CameraService, useExisting: MockCameraService },
        MockAuthStateService,
        { provide: AuthStateService, useExisting: MockAuthStateService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CameraListByStaffComponent);
    component = fixture.componentInstance;
    camSvc = TestBed.inject(MockCameraService);
    auth = TestBed.inject(MockAuthStateService);
  });

  it('shows skeletons while loading, then hides after service resolves (AAA)', async () => {
    // Arrange
    const d = deferred<Camera[] | null>();
    camSvc.getListAssignedCameras = () => d.promise;
    auth.setUser({ staffName: 'Alice' });

    // Act
    fixture.detectChanges();

    // Assert (loading)
    expect(fixture.debugElement.queryAll(By.css('.placeholder')).length).toBeGreaterThan(0);

    // Act (resolve)
    d.resolve([]);
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert (not loading)
    expect(fixture.debugElement.queryAll(By.css('.placeholder')).length).toBe(0);
    expect(component.isLoading()).toBeFalse();
  });

  it('renders empty state when no cameras (AAA)', async () => {
    // Arrange
    camSvc.getListAssignedCameras = async () => [];
    auth.setUser({ staffName: 'Bob' });

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const empty = fixture.debugElement.query(By.css('.text-center.text-body-secondary'));
    expect(empty).toBeTruthy();
    expect(empty.nativeElement.textContent).toContain('No cameras found');
    expect(empty.nativeElement.textContent).toContain('No cameras are assigned to you.');
  });

  it('renders camera grid when cameras are returned (AAA)', async () => {
    // Arrange
    const cams: Camera[] = [
      { id: 1, name: 'Gate' } as Camera,
      { id: 2, name: 'Lobby' } as Camera,
    ];
    camSvc.getListAssignedCameras = async () => cams;
    auth.setUser({ staffName: 'Carol' });

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const grid = fixture.debugElement.query(By.css('.camera-grid-stub'));
    expect(grid).toBeTruthy();
    expect(grid.nativeElement.textContent).toContain('count: 2');
    expect(component.cameras().length).toBe(2);
  });

  it('shows the current user name in header (AAA)', async () => {
    // Arrange
    camSvc.getListAssignedCameras = async () => [];
    auth.setUser({ staffName: 'Dan' });

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const header = fixture.debugElement.query(By.css('header .text-body-secondary'));
    expect(header.nativeElement.textContent).toContain('User: #Dan');
  });

  it('shows error alert when service rejects (AAA)', async () => {
    // Arrange
    camSvc.getListAssignedCameras = async () => { throw new Error('Failed to load cameras.'); };
    auth.setUser({ staffName: 'Eve' });

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'));
    expect(alert).toBeTruthy();
    expect(alert.nativeElement.textContent).toContain('Failed to load cameras.');
    expect(component.isLoading()).toBeFalse();
  });
});

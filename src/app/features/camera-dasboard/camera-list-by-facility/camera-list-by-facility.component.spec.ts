import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { CameraListByFacilityComponent } from './camera-list-by-facility.component';
import { ActivatedRoute } from '@angular/router';
import type { Camera } from '../../../core/services/camera/camera.types';
import { CameraService } from '../../../core/services/camera/camera.service';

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
  getListCamerasByFacilityId: (facilityId: number) => Promise<Camera[] | null> = async () => [];
}

/* ------------------------------ Test helpers ----------------------------- */
function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('CameraListByFacilityComponent', () => {
  let fixture: ComponentFixture<CameraListByFacilityComponent>;
  let component: CameraListByFacilityComponent;
  let service: MockCameraService;

  let routeFacilityId: string | null = '1';
  const routeMock: Partial<ActivatedRoute> = {
    snapshot: {
      paramMap: {
        get: (key: string) => (key === 'facilityId' ? routeFacilityId : null),
      } as any,
    } as any,
  };

  beforeEach(async () => {
    TestBed.overrideComponent(CameraListByFacilityComponent, {
      set: { imports: [CameraGridStubComponent] },
    });

    await TestBed.configureTestingModule({
      imports: [CameraListByFacilityComponent, CameraGridStubComponent],
      providers: [
        { provide: ActivatedRoute, useValue: routeMock },
        MockCameraService,
        { provide: CameraService, useExisting: MockCameraService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CameraListByFacilityComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(MockCameraService);
  });

  it('shows error when facility id is invalid', async () => {
    // Arrange
    routeFacilityId = 'NaN';

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    expect(component.facilityId).toBeNaN();
    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'));
    expect(alert).toBeTruthy();
    expect(alert.nativeElement.textContent).toContain('Invalid facility id.');
    expect(component.isLoading()).toBeFalse();
  });

  it('shows skeletons while loading then hides after service resolves', async () => {
    // Arrange
    routeFacilityId = '5';
    const d = deferred<Camera[] | null>();
    service.getListCamerasByFacilityId = () => d.promise;

    // Act (initial detect kicks off ngOnInit)
    fixture.detectChanges();

    // Assert (loading state)
    expect(fixture.debugElement.queryAll(By.css('.placeholder')).length).toBeGreaterThan(0);

    // Act (resolve)
    d.resolve([]);
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert (not loading)
    expect(fixture.debugElement.queryAll(By.css('.placeholder')).length).toBe(0);
    expect(component.isLoading()).toBeFalse();
  });

  it('renders empty state when no cameras', async () => {
    // Arrange
    routeFacilityId = '10';
    service.getListCamerasByFacilityId = async () => [];

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const empty = fixture.debugElement.query(By.css('.text-center.text-body-secondary'));
    expect(empty).toBeTruthy();
    expect(empty.nativeElement.textContent).toContain('No cameras found');
  });

  it('renders camera grid with returned cameras', async () => {
    // Arrange
    routeFacilityId = '12';
    const cams: Camera[] = [
      { id: 1, name: 'A' } as Camera,
      { id: 2, name: 'B' } as Camera,
      { id: 3, name: 'C' } as Camera,
    ];
    service.getListCamerasByFacilityId = async () => cams;

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const grid = fixture.debugElement.query(By.css('.camera-grid-stub'));
    expect(grid).toBeTruthy();
    expect(grid.nativeElement.textContent).toContain('count: 3');
    expect(component.cameras().length).toBe(3);
  });

  it('displays facility id in header', async () => {
    // Arrange
    routeFacilityId = '42';
    service.getListCamerasByFacilityId = async () => [];

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const header = fixture.debugElement.query(By.css('header .text-body-secondary'));
    expect(header.nativeElement.textContent).toContain('Facility #42');
  });

  it('shows error message when service rejects', async () => {
    // Arrange
    routeFacilityId = '3';
    service.getListCamerasByFacilityId = async () => {
      throw new Error('Failed to load cameras');
    };

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'));
    expect(alert).toBeTruthy();
    expect(alert.nativeElement.textContent).toContain('Failed to load cameras');
    expect(component.isLoading()).toBeFalse();
  });
});

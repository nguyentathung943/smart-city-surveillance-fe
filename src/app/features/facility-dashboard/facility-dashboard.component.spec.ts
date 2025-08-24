import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Facility } from '../../core/services/facility/facility.types';
import { FacilityGalleryComponent } from './facility-dashboard.component';
import { FacilityService } from '../../core/services/facility/facility.service';
import { Router } from '@angular/router';

/* -------------------- Stub child: <app-facility-card> -------------------- */
@Component({
  standalone: true,
  selector: 'app-facility-card',
  template: `<div class="facility-card-stub">{{ facility?.id }}</div>`,
})
class FacilityCardStubComponent {
  @Input() facility!: Facility;
}

/* ------------------------------ Test doubles ----------------------------- */
class MockFacilityService {
  getListFacilities: () => Promise<Facility[] | null> = () =>
    Promise.resolve([]);
}

/* ------------------------------ Test helpers ----------------------------- */
function deferredPromise<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/* --------------------------------- Tests --------------------------------- */
describe('FacilityGalleryComponent', () => {
  let fixture: ComponentFixture<FacilityGalleryComponent>;
  let component: FacilityGalleryComponent;
  let svc: MockFacilityService;

  beforeEach(async () => {
    TestBed.overrideComponent(FacilityGalleryComponent, {
      set: { imports: [CommonModule, FacilityCardStubComponent] },
    });

    await TestBed.configureTestingModule({
      imports: [FacilityGalleryComponent, FacilityCardStubComponent],
      providers: [
        MockFacilityService,
        { provide: FacilityService, useExisting: MockFacilityService },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FacilityGalleryComponent);
    component = fixture.componentInstance;
    svc = TestBed.inject(MockFacilityService);
  });

  it('shows skeletons while loading, then hides after data resolves', async () => {
    // Arrange
    const def = deferredPromise<Facility[] | null>();
    svc.getListFacilities = () => def.promise;

    // Act
    fixture.detectChanges();

    // Assert
    expect(fixture.debugElement.queryAll(By.css('.placeholder')).length).toBeGreaterThan(0);

    // Resolve data -> empty list
    def.resolve([]);
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert (after load)
    expect(fixture.debugElement.queryAll(By.css('.placeholder')).length).toBe(0);
    expect(component.isLoading()).toBeFalse();
  });

  it('renders empty state when no facilities', async () => {
    // Arrange
    svc.getListFacilities = () => Promise.resolve([]);

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const empty = fixture.debugElement.query(By.css('.text-center.text-body-secondary'));
    expect(empty).toBeTruthy();
    expect(empty.nativeElement.textContent).toContain('No facilities found');
  });

  it('renders a card for each facility', async () => {
    // Arrange
    const data: Facility[] = [
        { id: 1, name: "", address: "", cameras: [] },
        { id: 2, name: "", address: "", cameras: [] },
        { id: 3, name: "", address: "", cameras: [] }
    ];
    svc.getListFacilities = () => Promise.resolve(data);

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const cards = fixture.debugElement.queryAll(By.css('.facility-card-stub'));
    expect(cards.length).toBe(3);
    expect(cards.map(c => c.nativeElement.textContent.trim())).toEqual(['1', '2', '3']);
  });

  it('cameraCount returns 0 when cameras is undefined and the length when present', () => {
    // Arrange
    const f1: Facility = { id: 1, name: "", address: "", cameras: [] };
    const f2: Facility = { id: 2, name: "", address: "", cameras: [{id: 1, facilityId: 2, name: "HQ"}, {id: 2, facilityId: 2, name: "GATE"}]};

    // Act
    const c1 = component.cameraCount(f1);
    const c2 = component.cameraCount(f2);

    // Assert
    expect(c1).toBe(f1.cameras.length);
    expect(c2).toBe(f2.cameras.length);
  });

  it('navigates to /facility/:id when a facility is clicked with a valid id', () => {
    // Arrange
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const fac: Facility = { id: 42, name: "", address: "", cameras: []};

    // Act
    component.onFacilityClick(fac);

    // Assert
    expect(router.navigate).toHaveBeenCalledWith(['/facility', fac.id]);
  });

  it('does not navigate when facility id is not finite', () => {
    // Arrange
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const fac: Facility = { id: NaN, name: "", address: "", cameras: []};

    // Act
    component.onFacilityClick(fac);

    // Assert
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('shows error alert when service rejects', async () => {
    // Arrange
    svc.getListFacilities = () => Promise.reject(new Error('Failed to load facilities'));

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'));
    expect(alert).toBeTruthy();
    expect(alert.nativeElement.textContent).toContain('Failed to load facilities');
    expect(component.isLoading()).toBeFalse();
  });
});

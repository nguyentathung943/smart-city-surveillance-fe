import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink, provideRouter, ParamMap } from '@angular/router';
import { DatePipe } from '@angular/common';

import { IncidentDetailComponent } from './incident-detail.component';
import type { Incident } from '../../../core/services/incident/incident.types';
import { IncidentService } from '../../../core/services/incident/incident.service';

/* ---- Minimal stub for the child grid ---- */
@Component({
  standalone: true,
  selector: 'app-incident-attachment-grid',
  template: `<div class="attachment-grid-stub">#{{ incidentId }}</div>`,
})
class IncidentAttachmentGridStubComponent {
  @Input() incidentId!: number;
}

/* ---- Simple mock service ---- */
class MockIncidentService {
  getIncidentById = jasmine.createSpy<(id: number) => Promise<Incident | null>>()
    .and.resolveTo(null);
}

/* ---- Tiny helper to build a component with a specific route id ---- */
function buildWithRouteId(id: string) {
  const routeMock: ActivatedRoute = {
    snapshot: {
      paramMap: {
        get: (k: string) => (k === 'id' ? id : null),
        has: () => true,
        keys: ['id'],
      } as unknown as ParamMap,
    },
  } as ActivatedRoute;

  return {
    routeMock,
  };
}

describe('IncidentDetailComponent (simple)', () => {
  beforeEach(async () => {
    TestBed.overrideComponent(IncidentDetailComponent, {
      set: { imports: [RouterLink, DatePipe, IncidentAttachmentGridStubComponent] },
    });

    await TestBed.configureTestingModule({
      imports: [IncidentDetailComponent, IncidentAttachmentGridStubComponent],
      providers: [
        provideRouter([]),
        MockIncidentService,
        { provide: IncidentService, useExisting: MockIncidentService },
      ],
    }).compileComponents();
  });

  it('shows error when route id is invalid', async () => {
    const { routeMock } = buildWithRouteId('NaN');
    TestBed.overrideProvider(ActivatedRoute, { useValue: routeMock });

    const fixture: ComponentFixture<IncidentDetailComponent> =
      TestBed.createComponent(IncidentDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'));
    expect(alert).toBeTruthy();
    expect(alert.nativeElement.textContent).toContain('Invalid incident id');
  });

  it('shows spinner while loading then hides after service resolves', async () => {
    const { routeMock } = buildWithRouteId('100');
    TestBed.overrideProvider(ActivatedRoute, { useValue: routeMock });

    const fixture: ComponentFixture<IncidentDetailComponent> =
      TestBed.createComponent(IncidentDetailComponent);

    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.spinner-border'))).toBeTruthy();

    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.spinner-border'))).toBeNull();
  });

  it('renders "Assigning Staff" badge when no guard is assigned', async () => {
    const { routeMock } = buildWithRouteId('3003');
    TestBed.overrideProvider(ActivatedRoute, { useValue: routeMock });

    const svc = TestBed.inject(MockIncidentService);
    svc.getIncidentById.and.resolveTo({
      id: 3003,
      cameraId: 1,
      incidentTypeName: 'Alert',
      instruction: 'Observe',
      createdUtc: '2025-08-01T09:00:00Z',
      assignedGuardStaffId: null,
      assignedStaffName: null,
    } as unknown as Incident);

    const fixture: ComponentFixture<IncidentDetailComponent> =
      TestBed.createComponent(IncidentDetailComponent);

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const badge = fixture.debugElement.query(By.css('.badge.text-bg-warning'));
    expect(badge).toBeTruthy();
    expect(badge.nativeElement.textContent.trim()).toBe('Assigning Staff');
  });

  it('renders "Dispatched" badge and staff name when assigned', async () => {
    const { routeMock } = buildWithRouteId('2001');
    TestBed.overrideProvider(ActivatedRoute, { useValue: routeMock });

    const svc = TestBed.inject(MockIncidentService);
    svc.getIncidentById.and.resolveTo({
      id: 2001,
      cameraId: 2,
      cameraName: 'Gate A',
      incidentTypeName: 'Intrusion',
      instruction: 'Check',
      createdUtc: '2025-08-01T12:00:00Z',
      assignedGuardStaffId: 7,
      assignedStaffName: 'Alice',
    } as unknown as Incident);

    const fixture: ComponentFixture<IncidentDetailComponent> =
      TestBed.createComponent(IncidentDetailComponent);

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const ok = fixture.debugElement.query(By.css('.badge.text-bg-success'));
    expect(ok).toBeTruthy();
    const staff = fixture.debugElement.query(By.css('small.text-muted'));
    expect(staff.nativeElement.textContent).toContain('Alice');

    const grid = fixture.debugElement.query(By.css('.attachment-grid-stub'));
    expect(grid).toBeTruthy();
  });

  it('Back button exists', async () => {
    const { routeMock } = buildWithRouteId('10');
    TestBed.overrideProvider(ActivatedRoute, { useValue: routeMock });

    const fixture: ComponentFixture<IncidentDetailComponent> =
      TestBed.createComponent(IncidentDetailComponent);

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const back = fixture.debugElement.query(By.css('a.btn.btn-outline-secondary'));
    expect(back).toBeTruthy();
  });
});

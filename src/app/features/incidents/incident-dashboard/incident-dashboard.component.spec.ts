import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { IncidentDashboardComponent } from './incident-dashboard.component';
import type { Incident } from '../../../core/services/incident/incident.types';
import { IncidentService } from '../../../core/services/incident/incident.service';

/* ------------------------------ Test doubles ----------------------------- */
class MockIncidentService {
  getListIncidents = jasmine.createSpy<() => Promise<Incident[] | null>>()
    .and.resolveTo([]);
}

/* ------------------------------ Test helpers ----------------------------- */
function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e?: unknown) => void;
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

/* --------------------------------- Tests --------------------------------- */
describe('IncidentDashboardComponent', () => {
  let fixture: ComponentFixture<IncidentDashboardComponent>;
  let component: IncidentDashboardComponent;
  let svc: MockIncidentService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentDashboardComponent], // standalone SUT
      providers: [
        provideRouter([]),
        { provide: IncidentService, useClass: MockIncidentService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IncidentDashboardComponent);
    component = fixture.componentInstance;
    svc = TestBed.inject(IncidentService) as unknown as MockIncidentService;
  });

  it('shows spinner and disables Reload while loading, then hides after resolve', async () => {
    // Arrange
    const d = deferred<Incident[] | null>();
    svc.getListIncidents.and.returnValue(d.promise);

    // Act
    fixture.detectChanges();

    // Assert
    const spinner = fixture.debugElement.query(By.css('.spinner-border'));
    const reloadBtn = fixture.debugElement.query(By.css('button.btn.btn-outline-secondary')).nativeElement as HTMLButtonElement;
    expect(spinner).toBeTruthy();
    expect(reloadBtn.disabled).toBeTrue();

    // Act (resolve the call)
    d.resolve([]);
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert (no longer loading)
    expect(fixture.debugElement.query(By.css('.spinner-border'))).toBeNull();
    expect(reloadBtn.disabled).toBeFalse();
  });

  it('renders empty state when there are no incidents', async () => {
    // Arrange
    svc.getListIncidents.and.resolveTo([]);

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const empty = fixture.debugElement.query(By.css('.text-center.text-body-secondary'));
    expect(empty).toBeTruthy();
    expect(empty.nativeElement.textContent).toContain('No incidents');
  });

  it('renders table rows and status badges (assigning vs dispatched)', async () => {
    // Arrange
    const data: Incident[] = [
      {
        id: 1001,
        cameraId: 11,
        cameraName: 'Entrance',
        incidentTypeName: 'Intrusion',
        instruction: 'Check door',
        createdUtc: '2025-08-01T10:00:00Z',
        assignedGuardStaffId: null,
        assignedStaffName: null,
      } as unknown as Incident,
      {
        id: 1002,
        cameraId: 12,
        cameraName: 'Lobby',
        incidentTypeName: 'Loitering',
        instruction: 'Observe',
        createdUtc: '2025-08-01T10:05:00Z',
        assignedGuardStaffId: 7,
        assignedStaffName: 'Alice',
      } as unknown as Incident,
    ];
    svc.getListIncidents.and.resolveTo(data);

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const rows = fixture.debugElement.queryAll(By.css('tbody tr'));
    expect(rows.length).toBe(2);

    // row 1: assigning badge
    expect(rows[0].query(By.css('.badge.text-bg-warning')).nativeElement.textContent.trim())
      .toBe('Assigning Staff');

    // row 2: dispatched badge + staff name line
    expect(rows[1].query(By.css('.badge.text-bg-success')).nativeElement.textContent.trim())
      .toBe('Dispatched');
    const dispatchedDetail = rows[1].query(By.css('small.text-muted')).nativeElement.textContent.trim();
    expect(dispatchedDetail).toContain('Alice');

    // action link exists
    const btn = rows[0].query(By.css('a.btn.btn-sm.btn-primary'));
    expect(btn).toBeTruthy();
    expect(btn.nativeElement.textContent.trim()).toBe('View details');
  });

  it('shows error alert when service rejects and stops loading', async () => {
    // Arrange
    svc.getListIncidents.and.rejectWith(new Error('Failed to load incidents'));

    // Act
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'));
    expect(alert).toBeTruthy();
    expect(alert.nativeElement.textContent).toContain('Failed to load incidents');
    expect(component.loading()).toBeFalse();
  });

  it('Reload button calls service again and updates rows', async () => {
    // Arrange
    // First load returns 1 item
    const first: Incident[] = [
      { id: 1, cameraId: 1, incidentTypeName: 'A', instruction: '', createdUtc: '2025-08-01', assignedGuardStaffId: null } as unknown as Incident,
    ];
    // Second load returns 2 items
    const second: Incident[] = [
      ...first,
      { id: 2, cameraId: 2, incidentTypeName: 'B', instruction: '', createdUtc: '2025-08-02', assignedGuardStaffId: 5 } as unknown as Incident,
    ];

    svc.getListIncidents.and.resolveTo(first);

    // Act: initial load
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert: 1 row
    expect(fixture.debugElement.queryAll(By.css('tbody tr')).length).toBe(1);

    // Arrange next call
    svc.getListIncidents.and.resolveTo(second);

    // Act: click reload
    const reloadBtn = fixture.debugElement.query(By.css('button.btn.btn-outline-secondary')).nativeElement as HTMLButtonElement;
    reloadBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert: 2 rows after reload
    expect(fixture.debugElement.queryAll(By.css('tbody tr')).length).toBe(2);
    expect(svc.getListIncidents).toHaveBeenCalledTimes(2);
  });
});

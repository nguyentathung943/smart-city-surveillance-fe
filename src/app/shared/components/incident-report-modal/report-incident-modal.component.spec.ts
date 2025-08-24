// report-incident-modal.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { signal } from '@angular/core';

import { ReportIncidentModalComponent } from './report-incident-modal.component';
import { IncidentService } from '../../../core/services/incident/incident.service';
import type { ReportIncidentRequest } from '../../../core/services/incident/incident.types';

class MockIncidentService {
  reportIncident = jasmine.createSpy<(req: ReportIncidentRequest) => Promise<void>>()
    .and.resolveTo();
}

function setInputValue(fixture: ComponentFixture<ReportIncidentModalComponent>, selector: string, value: string) {
  const el = fixture.debugElement.query(By.css(selector))?.nativeElement as HTMLInputElement | HTMLTextAreaElement;
  el.value = value;
  el.dispatchEvent(new Event('input'));
}

function text(el: Element | null): string {
  return ((el as HTMLElement)?.textContent ?? '').trim();
}

describe('ReportIncidentModalComponent', () => {
  let fixture: ComponentFixture<ReportIncidentModalComponent>;
  let component: ReportIncidentModalComponent;
  let svc: MockIncidentService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportIncidentModalComponent], // standalone
      providers: [{ provide: IncidentService, useClass: MockIncidentService }],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportIncidentModalComponent);
    component = fixture.componentInstance;
    svc = TestBed.inject(IncidentService) as unknown as MockIncidentService;

    component.isOpen = true;
    component.cameraId = 123;
  });

  it('renders modal when isOpen=true and binds aria attributes', () => {
    fixture.detectChanges();

    const modal = fixture.debugElement.query(By.css('.modal'))?.nativeElement as HTMLElement;
    expect(modal).toBeTruthy();
    expect(modal.getAttribute('role')).toBe('dialog');
    expect(modal.getAttribute('aria-modal')).toBe('true');

    const title = fixture.debugElement.query(By.css('#reportTitle'))?.nativeElement as HTMLElement;
    expect(text(title)).toBe('Report Incident');
  });

  it('shows validation messages when submitted with empty fields', () => {
    fixture.detectChanges();

    const form = fixture.debugElement.query(By.css('form'))?.nativeElement as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const invalids = fixture.debugElement.queryAll(By.css('.invalid-feedback.d-block'));
    expect(invalids.length).toBeGreaterThan(0);
    expect(invalids.some(de => text(de.nativeElement).includes('at least 3'))).toBeTrue();
    expect(invalids.some(de => text(de.nativeElement).includes('at least 5'))).toBeTrue();

    expect(svc.reportIncident).not.toHaveBeenCalled();
  });

  it('submits successfully: calls service and emits closed({success:true})', async () => {
    const closedVals: { success: boolean }[] = [];
    component.closed.subscribe(v => closedVals.push(v));

    fixture.detectChanges();

    setInputValue(fixture, '#incidentTypeName', 'Intrusion');
    setInputValue(fixture, '#instruction', 'Check gate now');

    const form = fixture.debugElement.query(By.css('form'))?.nativeElement as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(svc.reportIncident).toHaveBeenCalledTimes(1);
    expect(svc.reportIncident.calls.mostRecent().args[0]).toEqual({
      cameraId: 123,
      incidentTypeName: 'Intrusion',
      instruction: 'Check gate now',
    } as ReportIncidentRequest);

    expect(closedVals).toEqual([{ success: true }]);
    expect(component.loading()).toBeFalse();
    expect(component.errorMsg()).toBeNull();
  });

  it('shows error when service rejects and keeps modal open', async () => {
    svc.reportIncident.and.rejectWith(new Error('Network error'));

    fixture.detectChanges();

    setInputValue(fixture, '#incidentTypeName', 'Tamper');
    setInputValue(fixture, '#instruction', 'Inspect case');
    const form = fixture.debugElement.query(By.css('form'))?.nativeElement as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'))?.nativeElement as HTMLElement;
    expect(alert).toBeTruthy();
    expect(text(alert)).toContain('Network error');
    expect(component.isOpen).toBeTrue(); // still open
  });

  it('disables submit while loading and shows spinner text', async () => {
    let resolveLogin!: () => void;
    svc.reportIncident.and.returnValue(new Promise<void>(res => (resolveLogin = res)));

    fixture.detectChanges();
    setInputValue(fixture, '#incidentTypeName', 'Intrusion');
    setInputValue(fixture, '#instruction', 'Check area');

    // submit -> enters loading state
    const form = fixture.debugElement.query(By.css('form'))?.nativeElement as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    let submitBtn = fixture.debugElement.query(By.css('button[type="submit"]'))?.nativeElement as HTMLButtonElement;
    expect(submitBtn.disabled).toBeTrue();
    expect(text(submitBtn)).toContain('Submitting…');

    // finish pending promise
    resolveLogin();
    await fixture.whenStable();
    fixture.detectChanges();

    submitBtn = fixture.debugElement.query(By.css('button[type="submit"]'))!.nativeElement as HTMLButtonElement;
    expect(submitBtn.disabled).toBeFalse();
    expect(text(submitBtn)).toContain('Report');
  });

  it('close(false) resets form and emits closed({success:false})', () => {
    const closedVals: { success: boolean }[] = [];
    component.closed.subscribe(v => closedVals.push(v));

    fixture.detectChanges();

    setInputValue(fixture, '#incidentTypeName', 'X');
    setInputValue(fixture, '#instruction', 'Y');

    const closeBtn = fixture.debugElement.query(By.css('.btn-close'))?.nativeElement as HTMLButtonElement;
    closeBtn.click();
    fixture.detectChanges();

    expect(closedVals).toEqual([{ success: false }]);
    expect(component.form.value).toEqual({ incidentTypeName: '', instruction: '' });
  });

  it('backdrop click triggers close(false)', () => {
    const closedVals: { success: boolean }[] = [];
    component.closed.subscribe(v => closedVals.push(v));

    fixture.detectChanges();

    const backdrop = fixture.debugElement.query(By.css('.modal-backdrop'))?.nativeElement as HTMLElement;
    backdrop.click();
    fixture.detectChanges();

    expect(closedVals).toEqual([{ success: false }]);
  });

  it('blocks submit and shows error when cameraId is missing', async () => {
    component.cameraId = 0;
    fixture.detectChanges();

    setInputValue(fixture, '#incidentTypeName', 'Vandalism');
    setInputValue(fixture, '#instruction', 'Call guard');

    const form = fixture.debugElement.query(By.css('form'))?.nativeElement as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'))?.nativeElement as HTMLElement;
    expect(alert).toBeTruthy();
    expect(text(alert)).toContain('Missing cameraId.');
    expect(svc.reportIncident).not.toHaveBeenCalled();
  });

  it('aria-busy reflects loading state on the dialog container', async () => {
    let resolveFn!: () => void;
    svc.reportIncident.and.returnValue(new Promise<void>(res => (resolveFn = res)));

    fixture.detectChanges();
    setInputValue(fixture, '#incidentTypeName', 'Intrusion');
    setInputValue(fixture, '#instruction', 'Check area');

    const form = fixture.debugElement.query(By.css('form'))?.nativeElement as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const modal = fixture.debugElement.query(By.css('.modal'))?.nativeElement as HTMLElement;
    expect(modal.getAttribute('aria-busy')).toBe('true');

    resolveFn();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(modal.getAttribute('aria-busy')).toBe('false');
  });
});

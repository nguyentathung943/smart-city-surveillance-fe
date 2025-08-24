import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { IncidentAttachmentGridComponent } from './incident-attachment-grid.component';
import { IncidentService } from '../../../core/services/incident/incident.service';
import { AuthStateService } from '../../../core/services/auth/auth-state.service';
import { IncidentAttachment } from '../../../core/services/incident/incident.types';
import { signal } from '@angular/core';

class MockIncidentService {
  getListAttachmentByIncidentId = jasmine
    .createSpy<(id: number) => Promise<IncidentAttachment[] | null>>()
    .and.resolveTo([]);
  getAttachmentViewURL = jasmine
    .createSpy<(id: number) => Promise<string>>()
    .and.resolveTo('https://example.test/a/1');
  uploadAttachment = jasmine
    .createSpy<(incidentId: number, file: File) => Promise<void>>()
    .and.resolveTo();
}

class MockAuthStateService {
  isSecurityGuard = signal<boolean>(true);
}

function text(el: Element | null): string {
  return ((el as HTMLElement)?.textContent ?? '').trim();
}

function makeAttachment(overrides: Partial<IncidentAttachment> = {}): IncidentAttachment {
  return {
    id: 1,
    attachmentName: 'photo.jpg',
    attachmentExtension: '.jpg',
    uploadedUtc: '2025-08-01T10:00:00Z',
    incidentId: 42,
    ...overrides,
  } as IncidentAttachment;
}

describe('IncidentAttachmentGridComponent', () => {
  let fixture: ComponentFixture<IncidentAttachmentGridComponent>;
  let component: IncidentAttachmentGridComponent;
  let svc: MockIncidentService;
  let auth: MockAuthStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentAttachmentGridComponent], // standalone component
      providers: [
        { provide: IncidentService, useClass: MockIncidentService },
        { provide: AuthStateService, useClass: MockAuthStateService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(IncidentAttachmentGridComponent);
    component = fixture.componentInstance;
    svc = TestBed.inject(IncidentService) as unknown as MockIncidentService;
    auth = TestBed.inject(AuthStateService) as unknown as MockAuthStateService;
    component.incidentId = 42;
  });

  it('loads on @Input change and renders table rows', async () => {
    // Arrange
    const rows: IncidentAttachment[] = [
      makeAttachment({ id: 11, attachmentName: 'camA.jpg', attachmentExtension: '.jpg' }),
      makeAttachment({ id: 12, attachmentName: 'clip.mp4', attachmentExtension: '.mp4' }),
    ];
    svc.getListAttachmentByIncidentId.and.resolveTo(rows);

    // Act
    await component.ngOnChanges({ incidentId: {} as any });
    fixture.detectChanges();

    // Assert: count badge
    const badge = fixture.debugElement.query(By.css('.badge.text-bg-secondary'))?.nativeElement as HTMLElement;
    expect(text(badge)).toBe('2');

    // Assert: table rows
    const bodyRows = fixture.debugElement.queryAll(By.css('tbody tr'));
    expect(bodyRows.length).toBe(2);
    expect(text(bodyRows[0].query(By.css('td:nth-child(2)'))?.nativeElement ?? null)).toContain('camA.jpg');
    expect(text(bodyRows[1].query(By.css('td:nth-child(2)'))?.nativeElement ?? null)).toContain('clip.mp4');

    // Service called with the incident id
    expect(svc.getListAttachmentByIncidentId).toHaveBeenCalledOnceWith(42);
  });

  it('shows spinner while loading and hides after data arrives', async () => {
    // Arrange: pause response
    let resolveFn!: (v: IncidentAttachment[] | null) => void;
    const p = new Promise<IncidentAttachment[] | null>(res => (resolveFn = res));
    svc.getListAttachmentByIncidentId.and.returnValue(p);

    // Act: trigger load
    void component.reload();
    fixture.detectChanges();

    // Assert: spinner visible
    expect(fixture.debugElement.query(By.css('.spinner-border'))).toBeTruthy();

    // Finish
    resolveFn([]);
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert: spinner hidden
    expect(fixture.debugElement.query(By.css('.spinner-border'))).toBeNull();
  });

  it('shows error alert when service rejects and loading stops', async () => {
    // Arrange
    svc.getListAttachmentByIncidentId.and.rejectWith(new Error('Failed to load attachments'));

    // Act
    await component.reload();
    fixture.detectChanges();

    // Assert
    const alert = fixture.debugElement.query(By.css('.alert.alert-danger'))?.nativeElement as HTMLElement;
    expect(alert).toBeTruthy();
    expect(text(alert)).toContain('Failed to load attachments');
  });

  it('Upload button is visible for Security Guard and opens modal', () => {
    // Arrange: guard
    auth.isSecurityGuard.set(true);
    component.items.set([]);
    fixture.detectChanges();

    // Act: open
    const btn = fixture.debugElement.query(By.css('.btn.btn-sm.btn-primary'))?.nativeElement as HTMLButtonElement;
    expect(btn).toBeTruthy();
    btn.click();
    fixture.detectChanges();

    // Assert: modal visible
    const modal = fixture.debugElement.query(By.css('.modal.show'))?.nativeElement as HTMLElement;
    expect(modal).toBeTruthy();
  });

  it('Upload button is hidden when not a Security Guard', () => {
    // Arrange
    auth.isSecurityGuard.set(false);
    component.items.set([]);
    fixture.detectChanges();

    // Assert
    expect(fixture.debugElement.query(By.css('.btn.btn-sm.btn-primary'))).toBeNull();
  });

  it('onFile rejects non-image/video types', () => {
    // Arrange
    component.openUpload();
    fixture.detectChanges();

    const file = new File(['hello'], 'doc.txt', { type: 'text/plain' });
    const input = document.createElement('input');
    const evt = new Event('change');
    Object.defineProperty(input, 'files', { value: [file] });

    // Act
    component.onFile({ target: input } as unknown as Event);

    // Assert
    expect(component.fileToUpload).toBeNull();
    expect(component.uploadErr()).toBe('Only image and video files are allowed.');
  });

  it('onFile rejects files over 10MB', () => {
    // Arrange
    component.openUpload();
    fixture.detectChanges();

    const bigBlob = new Blob([new Uint8Array(10 * 1024 * 1024 + 1)]); // > 10MB
    const file = new File([bigBlob], 'big.mp4', { type: 'video/mp4' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });

    // Act
    component.onFile({ target: input } as unknown as Event);

    // Assert
    expect(component.fileToUpload).toBeNull();
    expect(component.uploadErr()).toBe('File size must not exceed 10MB.');
  });

  it('onFile accepts valid image/video file', () => {
    // Arrange
    component.openUpload();
    fixture.detectChanges();

    const file = new File([new Uint8Array(100)], 'ok.jpg', { type: 'image/jpeg' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });

    // Act
    component.onFile({ target: input } as unknown as Event);

    // Assert
    expect(component.fileToUpload).toBeTruthy();
    expect(component.uploadErr()).toBeNull();
  });

  it('submitUpload requires a file', async () => {
    // Arrange
    component.openUpload();
    component.fileToUpload = null;

    // Act
    await component.submitUpload();

    // Assert
    expect(component.uploadErr()).toBe('Please choose a valid file.');
    expect(svc.uploadAttachment).not.toHaveBeenCalled();
  });

  it('submitUpload uploads, closes modal, and reloads list', async () => {
    // Arrange
    component.openUpload();
    const f = new File([new Uint8Array(10)], 'ok.jpg', { type: 'image/jpeg' });
    component.fileToUpload = f;

    const listAfter: IncidentAttachment[] = [makeAttachment({ id: 99, attachmentName: 'new.jpg' })];
    svc.getListAttachmentByIncidentId.and.resolveTo(listAfter);

    // Act
    await component.submitUpload();
    fixture.detectChanges();

    // Assert
    expect(svc.uploadAttachment).toHaveBeenCalledOnceWith(42, f);
    expect(component.uploadOpen()).toBeFalse();
    expect(component.items()).toEqual(listAfter);
  });

  it('onViewAttachmentClick opens the returned URL in new tab via anchor element', async () => {
    // Arrange
    const url = 'https://example.test/view/22';
    svc.getAttachmentViewURL.and.resolveTo(url);

    // Spy on anchor creation and click
    const a = document.createElement('a');
    const clickSpy = spyOn(a, 'click');
    const createElSpy = spyOn(document, 'createElement').and.callFake((tag: string): HTMLElement => {
      if (tag.toLowerCase() === 'a') return a;
      return document.createElement(tag);
    });

    // Act
    await component.onViewAttachmentClick(makeAttachment({ id: 22 }));

    // Assert
    expect(svc.getAttachmentViewURL).toHaveBeenCalledOnceWith(22);
    expect(createElSpy).toHaveBeenCalledWith('a');
    expect(a.href).toBe(url);
    expect(a.target).toBe('_blank');
    expect(a.rel).toBe('noopener');
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });
});

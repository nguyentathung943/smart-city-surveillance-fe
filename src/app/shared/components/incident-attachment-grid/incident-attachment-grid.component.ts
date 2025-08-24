import { Component, Input, OnChanges, SimpleChanges, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IncidentService } from '../../../core/services/incident/incident.service';
import { AuthStateService } from '../../../core/services/auth/auth-state.service';
import { IncidentAttachment } from '../../../core/services/incident/incident.types';
@Component({
  selector: 'app-incident-attachment-grid',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './incident-attachment-grid.component.html'
})
export class IncidentAttachmentGridComponent implements OnChanges {
 @Input({ required: true }) incidentId!: number;
  private svc = inject(IncidentService);
  private authState = inject(AuthStateService);

  loading = signal(false);
  error = signal<string | null>(null);
  items = signal<IncidentAttachment[]>([]);

  uploadOpen = signal(false);
  uploadBusy = signal(false);
  uploadErr = signal<string | null>(null);
  fileToUpload: File | null = null;

  readonly isSecurityGuard = this.authState.isSecurityGuard;

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['incidentId'] && Number.isFinite(this.incidentId) && this.incidentId > 0) {
      await this.reload();
    }
  }

  async reload() {
    this.loading.set(true);
    this.error.set(null);
    try {
      this.items.set(await this.svc.getListAttachmentByIncidentId(this.incidentId) ?? []);
    } catch (e: any) {
      this.error.set(e?.message || 'Failed to load attachments');
    } finally {
      this.loading.set(false);
    }
  }

  async onViewAttachmentClick(attachment: IncidentAttachment) {
    try {
        const url = await this.svc.getAttachmentViewURL(attachment.id);

        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } 
    catch (e: any) {
        window.alert(e?.message ?? 'Failed to open attachment');
    }
  }

  openUpload() {
    this.uploadErr.set(null);
    this.fileToUpload = null;
    this.uploadOpen.set(true);
  }
  closeUpload() { if (!this.uploadBusy()) this.uploadOpen.set(false); }

  onFile(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files && input.files.length ? input.files[0] : null;
    if (!file) { this.fileToUpload = null; return; }

    // check type (image/* or video/*)
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      this.uploadErr.set('Only image and video files are allowed.');
      this.fileToUpload = null;
      return;
    }

    // check size (<= 10MB)
    if (file.size > 10 * 1024 * 1024) {
      this.uploadErr.set('File size must not exceed 10MB.');
      this.fileToUpload = null;
      return;
    }

    this.fileToUpload = file;
    this.uploadErr.set(null);
  }

  async submitUpload() {
    if (!this.fileToUpload) { this.uploadErr.set('Please choose a valid file.'); return; }
    this.uploadBusy.set(true);
    this.uploadErr.set(null);
    try {
      await this.svc.uploadAttachment(this.incidentId, this.fileToUpload);
      this.uploadOpen.set(false);
      await this.reload();
    } catch (e: any) {
      this.uploadErr.set(e?.message || 'Upload failed');
    } finally {
      this.uploadBusy.set(false);
    }
  }
}

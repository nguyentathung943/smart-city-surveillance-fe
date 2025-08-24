import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { IncidentService } from '../../../core/services/incident/incident.service';
import { ReportIncidentRequest } from '../../../core/services/incident/incident.types';

@Component({
  standalone: true,
  selector: 'app-report-incident-modal',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './report-incident-modal.component.html',
  styleUrls: ['./report-incident-modal.component.scss']
})
export class ReportIncidentModalComponent {
    @Input() isOpen = false;
    @Input() cameraId: number = 0;
    @Output() closed = new EventEmitter<{ success: boolean }>();

    private fb = inject(FormBuilder);
    private incidents = inject(IncidentService);
    
    loading = signal(false);
    errorMsg = signal<string | null>(null);

    form = this.fb.nonNullable.group({
        incidentTypeName: ['', [Validators.required, Validators.minLength(3)]],
        instruction: ['', [Validators.required, Validators.minLength(5)]],
    });

    get f() { return this.form.controls; }

    close(success = false) {
        if (this.loading()) return;
        this.errorMsg.set(null);
        if (!success) this.form.reset();
        this.closed.emit({ success });
    }

    async submit() {
        if (this.form.invalid || !this.cameraId) {
            this.form.markAllAsTouched();
            if (!this.cameraId) this.errorMsg.set('Missing cameraId.');
            return;
        }

        const payload: ReportIncidentRequest = {
            cameraId: this.cameraId,
            incidentTypeName: this.f.incidentTypeName.value.trim(),
            instruction: this.f.instruction.value.trim(),
        };

        this.loading.set(true);
        this.errorMsg.set(null);

        try {
            await this.incidents.reportIncident(payload);
            this.loading.set(false);
            this.close(true);
        } catch (err) {
            this.errorMsg.set(err instanceof Error ? err.message : 'Something went wrong.');
            this.loading.set(false);
        }
    }
}

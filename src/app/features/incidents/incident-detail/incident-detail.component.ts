import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { IncidentService } from '../../../core/services/incident/incident.service';
import { Incident } from '../../../core/services/incident/incident.types';
import { IncidentAttachmentGridComponent } from '../../../shared/components/incident-attachment-grid/incident-attachment-grid.component';

@Component({
  selector: 'app-incident-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, IncidentAttachmentGridComponent],
  templateUrl: './incident-detail.component.html'
})
export class IncidentDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private svc = inject(IncidentService);

  loading = signal(true);
  error = signal<string | null>(null);
  incident = signal<Incident | null>(null);

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) { this.error.set('Invalid incident id'); this.loading.set(false); return; }
    try { this.incident.set(await this.svc.getIncidentById(id)); }
    catch (e: any) { this.error.set(e?.message || 'Failed to load incident'); }
    finally { this.loading.set(false); }
  }
}

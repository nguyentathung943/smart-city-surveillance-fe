import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { IncidentService } from '../../../core/services/incident/incident.service';
import { Incident } from '../../../core/services/incident/incident.types';

@Component({
  selector: 'app-incident-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './incident-dashboard.component.html'
})
export class IncidentDashboardComponent implements OnInit {
  private svc = inject(IncidentService);
  loading = signal(true);
  error = signal<string | null>(null);
  incidents = signal<Incident[]>([]);
  rows = computed(() => this.incidents());

  async ngOnInit() { await this.reload(); }
  async reload() {
    this.loading.set(true); this.error.set(null);
    try { this.incidents.set(await this.svc.getListIncidents() ?? []); }
    catch (e: any) { this.error.set(e?.message || 'Failed to load incidents'); }
    finally { this.loading.set(false); }
  }
}

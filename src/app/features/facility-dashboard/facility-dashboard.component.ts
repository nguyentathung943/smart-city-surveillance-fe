import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FacilityService } from '../../core/services/facility/facility.service';
import type { Facility } from '../../core/services/facility/facility.types';
import { CommonModule } from '@angular/common';
import { FacilityCardComponent } from '../../shared/components/facility-card/facility-card.component';

@Component({
  standalone: true,
  selector: 'app-facility-dashboard',
    imports: [CommonModule, FacilityCardComponent],
  templateUrl: './facility-dashboard.component.html',
  styleUrls: ['./facility-dashboard.component.scss']
})
export class FacilityGalleryComponent implements OnInit {
  private facilityService = inject(FacilityService);
  private router = inject(Router);

  facilities = signal<Facility[]>([]);
  isLoading = signal(true);
  errorMessage = signal<string | null>(null);

  async ngOnInit() {
    try {
      const res = await this.facilityService.getListFacilities();
      this.facilities.set(res ?? []);
    } catch (err: any) {
      this.errorMessage.set(err?.message || 'Failed to load facilities.');
    } finally {
      this.isLoading.set(false);
    }
  }

  cameraCount(f: Facility): number {
    return Array.isArray(f.cameras) ? f.cameras.length : 0;
  }

  onFacilityClick(f: Facility) {
    const id = f.id;
    if (Number.isFinite(id)) {
      this.router.navigate(['/facility', id]);
    }
  }
}

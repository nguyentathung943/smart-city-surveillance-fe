import { Component, Input, inject } from '@angular/core';
import { Facility } from '../../../core/services/facility/facility.types';
import { Router } from '@angular/router';

@Component({
  selector: 'app-facility-card',
  standalone: true,
  templateUrl: './facility-card.component.html',
  styleUrls: ['./facility-card.component.scss']
})
export class FacilityCardComponent {
  @Input({ required: true }) facility!: Facility;

  private router = inject(Router);

  onOpenClick(event?: Event) {
    event?.stopPropagation();
    if (this.facility?.id) {
      this.router.navigateByUrl(`/facilities/${this.facility.id}/cameras`);
    }
  }

  onCardKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.onOpenClick();
    }
  }

  get cameraCount(): number {
    return Array.isArray(this.facility?.cameras) ? this.facility.cameras.length : 0;
  }
}

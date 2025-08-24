import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Camera } from '../../../core/services/camera/camera.types';
import { CameraService } from '../../../core/services/camera/camera.service';
import { CameraGridComponent } from '../../../shared/components/camera-grid/camera-grid.component';

@Component({
  selector: 'app-camera-list-by-facility',
  standalone: true,
  imports: [CommonModule, CameraGridComponent],
  templateUrl: './camera-list-by-facility.component.html',
  styleUrls: ['./camera-list-by-facility.component.scss'],
})
export class CameraListByFacilityComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private cameraService = inject(CameraService);

  facilityId = 0;
  cameras = signal<Camera[]>([]);
  isLoading = signal(true);
  errorMessage = signal<string | null>(null);

  async ngOnInit() {
    this.facilityId = Number(this.route.snapshot.paramMap.get('facilityId'));
    if (!Number.isFinite(this.facilityId) || this.facilityId <= 0) {
      this.errorMessage.set('Invalid facility id.');
      this.isLoading.set(false);
      return;
    }
    
    try {
      const res = await this.cameraService.getListCamerasByFacilityId(this.facilityId);
      this.cameras.set(res ?? []);
    } catch (err: any) {
      this.errorMessage.set(err?.message || 'Failed to load cameras.');
    } finally {
      this.isLoading.set(false);
    }
  }
}

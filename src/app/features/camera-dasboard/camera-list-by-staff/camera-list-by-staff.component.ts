import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Camera } from '../../../core/services/camera/camera.types';
import { CameraService } from '../../../core/services/camera/camera.service';
import { CameraGridComponent } from '../../../shared/components/camera-grid/camera-grid.component';
import { AuthStateService } from '../../../core/services/auth/auth-state.service';

@Component({
  selector: 'app-camera-list-by-staff',
  standalone: true,
  imports: [CommonModule, CameraGridComponent],
  templateUrl: './camera-list-by-staff.component.html',
  styleUrls: ['./camera-list-by-staff.component.scss'],
})
export class CameraListByStaffComponent implements OnInit {
  private cameraService = inject(CameraService);
  private authState = inject(AuthStateService);

  facilityId = 0;
  cameras = signal<Camera[]>([]);
  isLoading = signal(true);
  errorMessage = signal<string | null>(null);
  user = this.authState.user;

  async ngOnInit() {
    try {
      const res = await this.cameraService.getListAssignedCameras();
      this.cameras.set(res ?? []);
    } catch (err: any) {
      this.errorMessage.set(err?.message || 'Failed to load cameras.');
    } finally {
      this.isLoading.set(false);
    }
  }
}

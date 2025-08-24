import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Camera } from '../../../core/services/camera/camera.types';

@Component({
  selector: 'app-camera-grid',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './camera-grid.component.html',
  styleUrls: ['./camera-grid.component.scss']
})
export class CameraGridComponent {
  @Input({ required: true }) cameras: Camera[] = [];

  private router = inject(Router);

  openCamera(c: Camera) {
    if (!c?.id) return;
    this.router.navigateByUrl(`/camera/${c.id}/stream`);
  }

  trackById = (_: number, c: Camera) => c.id;
}

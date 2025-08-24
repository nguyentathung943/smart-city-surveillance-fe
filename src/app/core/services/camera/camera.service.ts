import { Injectable } from '@angular/core';
import CSCBaseService from '../base/base.service';
import { firstValueFrom } from 'rxjs';
import { Camera } from './camera.types';

@Injectable({ providedIn: 'root' })
export class CameraService extends CSCBaseService {
  constructor() {
    super('api/cameras');
  }

  async getListCamerasByFacilityId(facilityId: Number): Promise<Camera[]> {
    try {
      const res = await firstValueFrom(
        this.http.get<Camera[]>(`${this.baseUrl}/GetList/${facilityId}`)
      );

      if (res) {
        return res;
      } else {
        throw new Error('Error getting Cameras.');
      }

    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }

  async getListAssignedCameras(): Promise<Camera[]> {
    try {
      const res = await firstValueFrom(
        this.http.get<Camera[]>(`${this.baseUrl}/GetList/Guard`)
      );

      if (res) {
        return res;
      } else {
        throw new Error('Error getting Cameras.');
      }

    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }
}

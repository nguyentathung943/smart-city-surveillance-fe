import { Injectable } from '@angular/core';
import CSCBaseService from '../base/base.service';
import { firstValueFrom } from 'rxjs';
import { Facility } from './facility.types';

@Injectable({ providedIn: 'root' })
export class FacilityService extends CSCBaseService {
  constructor() {
    super('api/facilities');
  }
  
  async getListFacilities(): Promise<Facility[]> {
    try {
      const res = await firstValueFrom(
        this.http.get<Facility[]>(`${this.baseUrl}/GetList`)
      );

      if (res) {
        return res;
      } else {
        throw new Error('Error getting Facilities.');
      }

    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }
}

import { Injectable } from '@angular/core';
import CSCBaseService from '../base/base.service';
import { firstValueFrom } from 'rxjs';
import { Incident, IncidentAttachment, ReportIncidentRequest } from './incident.types';

@Injectable({ providedIn: 'root' })
export class IncidentService extends CSCBaseService {
  constructor() {
    super('api/incidents');
  }

  async getIncidentById(incidentId: number): Promise<Incident> {
    try {
      const res = await firstValueFrom(
        this.http.get<Incident>(`${this.baseUrl}/GetById/${incidentId}`)
      );

      if (res) {
        return res;
      } else {
        throw new Error('Error getting Incident');
      }

    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }

  async getAttachmentViewURL(attachmentId: number): Promise<string> {
    try {
      const res = await firstValueFrom(
        this.http.get(`${this.baseUrl}/Attachment/${attachmentId}`, {
          responseType: 'blob',
          observe: 'response'
        })
      );

      if (res.body) {
        return URL.createObjectURL(res.body);
      } else {
        throw new Error('Attachment not found or empty response');
      }

    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }

    async getListAttachmentByIncidentId(incidentId: number): Promise<IncidentAttachment[]> {
      try {
        const res = await firstValueFrom(
          this.http.get<IncidentAttachment[]>(`${this.baseUrl}/Attachment/${incidentId}/GetList`)
        );

        if (res) {
          return res;
        } else {
          throw new Error('Error getting Incident Attachments');
        }

      } catch (err) {
        throw new Error(this.extractErrorMessage(err));
      }
    }

  async getListIncidents(): Promise<Incident[]> {
    try {
      const res = await firstValueFrom(
        this.http.get<Incident[]>(`${this.baseUrl}/GetList`)
      );

      if (res) {
        return res;
      } else {
        throw new Error('Error getting Incident Details.');
      }

    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }
  
  async reportIncident(incidentReportRequest: ReportIncidentRequest): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post<void>(`${this.baseUrl}/ReportIncident`, incidentReportRequest)
      );
      return true;
    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }

  async uploadAttachment(incidentId: number, file: File): Promise<void> {
    const form = new FormData();
    form.append('File', file);
    try {
      await firstValueFrom(
        this.http.post(`${this.baseUrl}/Attachment/${incidentId}`, form)
      );
    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }
}

import { Injectable } from '@angular/core';
import CSCBaseService from '../base/base.service';
import { ErrorData } from 'hls.js';
import { ProblemDetail } from '../base/base.types';

@Injectable({ providedIn: 'root' })
export class StreamingService extends CSCBaseService {

    constructor() {
        super('api/cameras/stream');
    }
  
    getStreamingUrl(cameraId: Number): string {
        return `${this.baseUrl}/${cameraId}/ServeStream`
    }

    parseErrorData(error: ErrorData): string {
        const raw = error?.networkDetails?.response;
        if (!raw) return error.details;

        try {
            const parsed = JSON.parse(raw) as Partial<ProblemDetail>;
            if (parsed?.detail) return parsed.detail;
            if (parsed?.title) return parsed.title;
            return `Error ${parsed?.status ?? ''}`.trim();
        } catch {
            // not JSON or invalid format
            return typeof raw === 'string' && raw.trim() 
            ? raw 
            : 'Unknown error.';
        }
    }
}

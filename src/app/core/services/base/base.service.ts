import { inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ProblemDetail } from './base.types';
import { AuthStateService } from '../auth/auth-state.service';

export default abstract class CSCBaseService {
    protected http = inject(HttpClient);
    protected baseUrl: string;
    protected authState = inject(AuthStateService)

    constructor(path: string) {
        this.baseUrl = `${environment.apiUrl}/${path}`;
    }

    protected extractErrorMessage(err: unknown): string {
        if (err instanceof HttpErrorResponse) {
            if (err.error && typeof err.error === 'object' && 'detail' in err.error) {
                return (err.error as ProblemDetail).detail;
            }
            if (typeof err.error === 'string') {
                return err.error;
            }
            return err.statusText || 'Request failed';
        }

        return 'An unexpected error occurred.';
    }
}

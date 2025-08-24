import { Routes } from '@angular/router';
import { HlsPlayerComponent } from './features/hls-stream/hls-stream.component';
import { LoginComponent } from './features/auth/login.component';
import { HomeComponent } from './features/home/home.component';
import { authGuard } from './core/guards/auth.guard';
import { securityStaffGuard } from './core/guards/securityStaff.guard';
import { opsGuard } from './core/guards/ops.guard';

import { UnauthorizedComponent } from './pages/unauthorized/unauthorized.component';
import { FacilityGalleryComponent } from './features/facility-dashboard/facility-dashboard.component';
import { CameraListByFacilityComponent } from './features/camera-dasboard/camera-list-by-facility/camera-list-by-facility.component';
import { CameraListByStaffComponent } from './features/camera-dasboard/camera-list-by-staff/camera-list-by-staff.component';

import { IncidentDashboardComponent } from './features/incidents/incident-dashboard/incident-dashboard.component';
import { IncidentDetailComponent } from './features/incidents/incident-detail/incident-detail.component';

export const routes: Routes = [
    { path: '', component: HomeComponent},
    { path: 'camera/:cameraId/stream', component: HlsPlayerComponent, canMatch: [authGuard]},
    {
        path: 'facilities',
        component: FacilityGalleryComponent,
        canActivate: [opsGuard],
        canMatch: [authGuard]
    },
    {
        path: 'facilities/:facilityId/cameras',
        component: CameraListByFacilityComponent,
        canActivate: [opsGuard],
        canMatch: [authGuard]
    },
    {
        path: 'cameras',
        component: CameraListByStaffComponent,
        canActivate: [securityStaffGuard],
        canMatch: [authGuard]
    },
    { path: 'incidents', component: IncidentDashboardComponent, canMatch: [authGuard] },
    { path: 'incidents/:id', component: IncidentDetailComponent, canMatch: [authGuard] },
    { path: 'login', component: LoginComponent },
    { path: 'unauthorized', component: UnauthorizedComponent },
    { path: '**', redirectTo: '' }
];

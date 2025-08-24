
export interface Incident {
    id: number,
    cameraId: string,
    incidentTypeName: string,
    instruction: string,
    createdUtc: Date,
    assignedGuardStaffId?: number,
    assignedStaffName?: string,
    cameraName?: string
}

export interface ReportIncidentRequest {
    cameraId: number,
    incidentTypeName: string,
    instruction: string
}

export interface IncidentAttachment {
    id: number,
    attachmentName: string,
    attachmentExtension: string,
    incidentId: number,
    uploadedUtc: string
}

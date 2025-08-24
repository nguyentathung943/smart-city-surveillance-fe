import { Camera } from "../camera/camera.types";

export interface Facility {
    id: number;
    name: string;
    address: string;
    cameras: Camera[];
}

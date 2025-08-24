import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';

import { CameraGridComponent } from './camera-grid.component';
import type { Camera } from '../../../core/services/camera/camera.types';

describe('CameraGridComponent', () => {
  let fixture: ComponentFixture<CameraGridComponent>;
  let component: CameraGridComponent;
  let router: Router;

  const cams: Camera[] = [
    { id: 1, name: 'Gate A' } as Camera,
    { id: 2, name: 'Gate B' } as Camera,
    { id: 3, name: 'Lobby' } as Camera,
    { id: 4, name: 'Parking' } as Camera,
    { id: 5, name: 'Warehouse' } as Camera,
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CameraGridComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CameraGridComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
  });

  it('renders up to 4 camera tiles with names', () => {
    // Arrange
    component.cameras = cams;

    // Act
    fixture.detectChanges();

    // Assert
    const tiles = fixture.debugElement.queryAll(By.css('.camera-tile'));
    expect(tiles.length).toBe(4);

    const titles = tiles.map(t =>
      (t.query(By.css('.tile-title')).nativeElement as HTMLElement).textContent?.trim()
    );
    expect(titles).toEqual(['Gate A', 'Gate B', 'Lobby', 'Parking']);
  });

  it('navigates to camera stream on tile click', async () => {
    // Arrange
    component.cameras = cams;
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    // Act
    fixture.detectChanges();
    const firstTile = fixture.debugElement.query(By.css('.camera-tile'));
    (firstTile.nativeElement as HTMLElement).click();

    // Assert
    expect(navSpy).toHaveBeenCalledOnceWith('/camera/1/stream');
  });

  it('trackById returns the camera id', () => {
    // Arrange
    const c: Camera = { id: 123, name: 'X' } as Camera;

    // Act
    const key = component.trackById(0, c);

    // Assert
    expect(key).toBe(123);
  });

  it('does nothing when camera has no id', async () => {
    // Arrange
    const bad: Camera = { id: undefined as unknown as number, name: 'No ID' } as Camera;
    component.cameras = [bad];
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    // Act
    fixture.detectChanges();
    const tile = fixture.debugElement.query(By.css('.camera-tile'));
    (tile.nativeElement as HTMLElement).click();

    // Assert
    expect(navSpy).not.toHaveBeenCalled();
  });

  it('tiles are buttons (role, tabindex) for accessibility', () => {
    // Arrange
    component.cameras = cams.slice(0, 1);

    // Act
    fixture.detectChanges();

    // Assert
    const tile = fixture.debugElement.query(By.css('.camera-tile')).nativeElement as HTMLElement;
    expect(tile.getAttribute('role')).toBe('button');
    expect(tile.getAttribute('tabindex')).toBe('0');
  });
});

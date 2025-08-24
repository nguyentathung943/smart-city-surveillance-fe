import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';

import { FacilityCardComponent } from './facility-card.component';
import type { Facility } from '../../../core/services/facility/facility.types';

type MinimalCamera = { id?: number; name?: string };

describe('FacilityCardComponent', () => {
  let fixture: ComponentFixture<FacilityCardComponent>;
  let component: FacilityCardComponent;
  let router: Router;

  const text = (el: Element | null): string => ((el as HTMLElement)?.textContent ?? '').trim();

  const makeFacility = (over: Partial<Facility>): Facility =>
    ({
      id: 101,
      name: 'Main Facility',
      address: '123 Street',
      cameras: [],
      ...over,
    } as unknown as Facility);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FacilityCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FacilityCardComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
  });

  it('renders name, address, and pluralized camera count', () => {
    // Arrange
    const cams: MinimalCamera[] = [{}, {}, {}];
    component.facility = makeFacility({ cameras: cams as unknown as Facility['cameras'] });

    // Act
    fixture.detectChanges();

    // Assert
    const nameEl = fixture.debugElement.query(By.css('h3'))?.nativeElement as HTMLElement | undefined;
    const addrEl = fixture.debugElement.query(By.css('.address'))?.nativeElement as HTMLElement | undefined;
    const chipEl = fixture.debugElement.query(By.css('.chip'))?.nativeElement as HTMLElement | undefined;

    expect(text(nameEl ?? null)).toContain('Main Facility');
    expect(text(addrEl ?? null)).toContain('123 Street');
    expect(text(chipEl ?? null)).toContain('3 cameras');
  });

  it('uses singular "camera" when count is 1', () => {
    // Arrange
    const cams: MinimalCamera[] = [{}];
    component.facility = makeFacility({ cameras: cams as unknown as Facility['cameras'] });

    // Act
    fixture.detectChanges();

    // Assert
    const chipEl = fixture.debugElement.query(By.css('.chip'))?.nativeElement as HTMLElement | undefined;
    expect(text(chipEl ?? null)).toContain('1 camera');
  });

  it('cameraCount is 0 when cameras are missing', () => {
    // Arrange
    component.facility = makeFacility({ cameras: undefined as unknown as Facility['cameras'] });

    // Act
    fixture.detectChanges();

    // Assert
    expect(component.cameraCount).toBe(0);
    const chipEl = fixture.debugElement.query(By.css('.chip'))?.nativeElement as HTMLElement | undefined;
    expect(text(chipEl ?? null)).toContain('0 cameras');
  });

  it('clicking the card navigates to /facilities/:id/cameras', () => {
    // Arrange
    component.facility = makeFacility({ id: 555, name: 'Plant' });
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    // Act
    fixture.detectChanges();
    const card = fixture.debugElement.query(By.css('article.facility-card')).nativeElement as HTMLElement;
    card.click();

    // Assert
    expect(navSpy).toHaveBeenCalledOnceWith('/facilities/555/cameras');
  });

  it('clicking the inner button navigates once and does not bubble to the card', () => {
    // Arrange
    component.facility = makeFacility({ id: 777 });
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    // Act
    fixture.detectChanges();
    const btn = fixture.debugElement.query(By.css('button.btn.btn-icon')).nativeElement as HTMLButtonElement;
    btn.click();

    // Assert
    expect(navSpy).toHaveBeenCalledTimes(1);
    expect(navSpy).toHaveBeenCalledWith('/facilities/777/cameras');
  });

  it('keyboard Enter on card triggers navigation', () => {
    // Arrange
    component.facility = makeFacility({ id: 888 });
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();

    // Act
    const cardEl = fixture.debugElement.query(By.css('article.facility-card')).nativeElement as HTMLElement;
    cardEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    // Assert
    expect(navSpy).toHaveBeenCalledOnceWith('/facilities/888/cameras');
  });

  it('keyboard Space on card triggers navigation', () => {
    // Arrange
    component.facility = makeFacility({ id: 889 });
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();

    // Act
    const cardEl = fixture.debugElement.query(By.css('article.facility-card')).nativeElement as HTMLElement;
    cardEl.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));

    // Assert
    expect(navSpy).toHaveBeenCalledOnceWith('/facilities/889/cameras');
  });

  it('does not navigate when facility id is missing', () => {
    // Arrange
    component.facility = makeFacility({ id: undefined as unknown as number });
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    // Act
    fixture.detectChanges();
    const card = fixture.debugElement.query(By.css('article.facility-card')).nativeElement as HTMLElement;
    card.click();

    // Assert
    expect(navSpy).not.toHaveBeenCalled();
  });
});

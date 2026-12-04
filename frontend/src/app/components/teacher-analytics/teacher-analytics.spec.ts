import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TeacherAnalytics } from './teacher-analytics';

describe('TeacherAnalytics', () => {
  let component: TeacherAnalytics;
  let fixture: ComponentFixture<TeacherAnalytics>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeacherAnalytics],
    }).compileComponents();

    fixture = TestBed.createComponent(TeacherAnalytics);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

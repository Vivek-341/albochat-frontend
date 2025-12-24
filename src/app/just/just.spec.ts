import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Just } from './just';

describe('Just', () => {
  let component: Just;
  let fixture: ComponentFixture<Just>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Just]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Just);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

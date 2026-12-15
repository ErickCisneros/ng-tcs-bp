import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LogoAvatar } from './logo-avatar';

describe('LogoAvatar', () => {
  let component: LogoAvatar;
  let fixture: ComponentFixture<LogoAvatar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogoAvatar],
    }).compileComponents();

    fixture = TestBed.createComponent(LogoAvatar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

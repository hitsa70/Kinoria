import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should render the portfolio and link to the Instagram profile', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    http.expectOne('/api/artworks').flush([
      {
        id: 1,
        title: 'Peacock in Jewel Tones',
        description: 'Framed Kinusaiga art with layered fabric and peacock detail',
        imageUrl: 'assets/art1.jpg',
        price: null,
        likes: 0,
        dislikes: 0
      },
      {
        id: 2,
        title: 'Elephant & Lotus',
        description: 'Handcrafted framed textile art with lotus blossoms',
        imageUrl: 'assets/art2.jpg',
        price: null,
        likes: 0,
        dislikes: 0
      }
    ]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Art shaped by');
    expect(compiled.querySelector('.instagram-follow')?.getAttribute('href'))
      .toBe('https://www.instagram.com/_.kinoria._/');
    expect(compiled.querySelector('.instagram-profile')?.getAttribute('href'))
      .toBe('https://www.instagram.com/_.kinoria._/');
    const productImages = compiled.querySelectorAll<HTMLImageElement>('.art-image img');
    expect(productImages[0].getAttribute('src')).toBe('assets/sample1.jpeg');
    expect(productImages[1].getAttribute('src')).toBe('assets/sample2.jpeg');
  });

  it('shows field errors without sending an incomplete inquiry', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    http.expectOne('/api/artworks').flush([]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const inquiryForm = fixture.debugElement.query(By.css('form')).injector.get(NgForm);
    expect(inquiryForm.invalid).toBeTrue();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(inquiryForm.submitted).toBeTrue();
    const errors = (fixture.nativeElement as HTMLElement).querySelectorAll('.field-error');
    expect(errors.length).toBe(3);
    expect(form.textContent).toContain('Please enter your name.');
    expect(form.textContent).toContain('Please enter your email address.');
    expect(form.textContent).toContain('Please tell me a little about your inquiry.');
    http.expectNone('/api/inquiry');
  });

  it('opens a prefilled email draft without requiring an attachment', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    http.expectOne('/api/artworks').flush([]);
    fixture.detectChanges();

    const app = fixture.componentInstance;
    app.inquiry = {
      name: 'Rutuja Pawale',
      email: 'artist@example.com',
      message: 'I would like to enquire about a custom piece.'
    };
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const inquiryForm = fixture.debugElement.query(By.css('form')).injector.get(NgForm);
    expect(inquiryForm.valid).toBeTrue();

    spyOn(app, 'navigateToMailDraft');
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(app.navigateToMailDraft).toHaveBeenCalledOnceWith(app.draftEmailUrl);
    expect(app.draftEmailUrl.startsWith('mailto:hiteshchoudhary70%40gmail.com?')).toBeTrue();
    const mailParams = new URLSearchParams(app.draftEmailUrl.split('?')[1]);
    expect(mailParams.get('subject')).toBe('Kinoria inquiry from Rutuja Pawale');
    expect(mailParams.get('body')).toContain('I would like to enquire about a custom piece.');
    expect(mailParams.get('body')).not.toContain('Selected file:');
    expect(form.textContent).toContain('Your draft is ready.');
  });

  it('shares the selected attachment when the browser supports file sharing', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    http.expectOne('/api/artworks').flush([]);
    fixture.detectChanges();
    await fixture.whenStable();

    const app = fixture.componentInstance;
    app.inquiry = {
      name: 'Rutuja Pawale',
      email: 'artist@example.com',
      message: 'I would like to enquire about a custom piece.'
    };
    app.selectedFile = new File(['image'], 'artwork.jpg', { type: 'image/jpeg' });
    spyOn(app, 'supportsFileSharing').and.returnValue(true);
    const shareSpy = spyOn(app, 'shareAttachment').and.returnValue(Promise.resolve());
    spyOn(app, 'navigateToMailDraft');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    const [file, subject, body, fallbackUrl] = shareSpy.calls.mostRecent().args;
    expect(file).toBe(app.selectedFile);
    expect(subject).toBe('Kinoria inquiry from Rutuja Pawale');
    expect(body).toContain('I would like to enquire about a custom piece.');
    expect(fallbackUrl).toBe(app.draftEmailUrl);
    expect(app.navigateToMailDraft).not.toHaveBeenCalled();
  });
});

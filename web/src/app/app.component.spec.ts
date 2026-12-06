import { By } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent]
    }).compileComponents();
  });

  it('renders the static portfolio and product images', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Art shaped by');
    expect(compiled.querySelector('.instagram-follow')?.getAttribute('href'))
      .toBe('https://www.instagram.com/_.kinoria._/');
    expect(compiled.querySelector('.instagram-profile')?.getAttribute('href'))
      .toBe('https://www.instagram.com/_.kinoria._/');

    const productImages = compiled.querySelectorAll<HTMLImageElement>('.image-preview-trigger img');
    expect(productImages.length).toBe(6);
    expect(productImages[0].getAttribute('src')).toBe('assets/sample1.jpeg');
    expect(productImages[1].getAttribute('src')).toBe('assets/sample2.jpeg');
    expect(productImages[2].getAttribute('src')).toBe('assets/wildflower-reverie.svg');
    expect(productImages[3].getAttribute('src')).toBe('assets/moonlit-heron.svg');
    expect(productImages[4].getAttribute('src')).toBe('assets/poppy-terracotta.svg');
    expect(productImages[5].getAttribute('src')).toBe('assets/finch-among-leaves.svg');
    expect(compiled.querySelector('.reactions')).toBeNull();
    expect(fixture.componentInstance.artworks.every(artwork => artwork.images.length > 0)).toBeTrue();
  });

  it('opens the image viewer, navigates products, and zooms accessibly', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const app = fixture.componentInstance;
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLButtonElement>('.image-preview-trigger')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('[role="dialog"]')?.textContent).toContain('Peacock in Jewel Tones');
    expect(document.body.style.overflow).toBe('hidden');

    compiled.querySelector<HTMLButtonElement>('[aria-label="Zoom in"]')?.click();
    fixture.detectChanges();
    expect(app.previewZoom).toBe(1.25);
    expect(compiled.querySelector('.zoom-controls')?.textContent).toContain('125%');

    expect(compiled.querySelectorAll('.viewer-thumbnails button').length).toBe(6);
    compiled.querySelector<HTMLButtonElement>('[aria-label="Next image or product"]')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('[role="dialog"]')?.textContent).toContain('Elephant & Lotus');
    expect(app.previewIndex).toBe(1);
    expect(app.previewZoom).toBe(1);

    compiled.querySelectorAll<HTMLButtonElement>('.viewer-thumbnails button')[3].click();
    fixture.detectChanges();
    expect(app.previewIndex).toBe(3);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(app.previewIndex).toBe(4);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();
    expect(app.previewIndex).toBe(3);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('shows field errors without sending an incomplete inquiry', async () => {
    const fixture = TestBed.createComponent(AppComponent);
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
  });

  it('opens a prefilled email draft without requiring an attachment', async () => {
    const fixture = TestBed.createComponent(AppComponent);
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
    expect(app.draftEmailUrl.startsWith('mailto:kinoriacares@gmail.com?')).toBeTrue();
    const mailParams = new URLSearchParams(app.draftEmailUrl.split('?')[1]);
    expect(mailParams.get('subject')).toBe('Kinoria inquiry from Rutuja Pawale');
    expect(mailParams.get('body')).toContain('I would like to enquire about a custom piece.');
    expect(mailParams.get('body')).not.toContain('Selected file:');
    expect(form.textContent).toContain('Your draft is ready.');
  });

  it('does not show a file upload option in the inquiry form', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    expect(form.querySelector('input[type="file"]')).toBeNull();
  });
});

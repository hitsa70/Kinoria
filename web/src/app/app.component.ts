import { Component, HostListener, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { ARTWORKS, Artwork } from './artworks';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, FormsModule],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent implements OnDestroy {
  readonly contactEmail = 'kinoriacares@gmail.com';
  artworks: Artwork[] = [...ARTWORKS];
  draftEmailUrl = '';
  inquiry = { name: '', email: '', message: '' };
  inquiryStatus = '';
  previewIndex: number | null = null;
  previewImageIndex = 0;
  previewZoom = 1;
  private previousBodyOverflow = '';

  get previewArtwork(): Artwork | null {
    return this.previewIndex === null ? null : this.artworks[this.previewIndex] ?? null;
  }

  get previewImageUrl(): string {
    return this.previewArtwork?.images[this.previewImageIndex] ?? '';
  }

  ngOnDestroy(): void {
    if (this.previewIndex !== null) {
      document.body.style.overflow = this.previousBodyOverflow;
    }
  }

  openPreview(artwork: Artwork): void {
    const index = this.artworks.findIndex(item => item.id === artwork.id);
    if (index < 0) return;

    this.previewIndex = index;
    this.previewImageIndex = 0;
    this.previewZoom = 1;
    this.previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  closePreview(): void {
    if (this.previewIndex === null) return;

    this.previewIndex = null;
    this.previewImageIndex = 0;
    this.previewZoom = 1;
    document.body.style.overflow = this.previousBodyOverflow;
  }

  selectPreviewImage(artworkIndex: number, imageIndex: number): void {
    const artwork = this.artworks[artworkIndex];
    if (!artwork || imageIndex < 0 || imageIndex >= artwork.images.length) return;
    this.previewIndex = artworkIndex;
    this.previewImageIndex = imageIndex;
    this.previewZoom = 1;
  }

  previousPreview(): void {
    this.navigatePreview(-1);
  }

  nextPreview(): void {
    this.navigatePreview(1);
  }

  zoomIn(): void {
    this.previewZoom = Math.min(3, Number((this.previewZoom + 0.25).toFixed(2)));
  }

  zoomOut(): void {
    this.previewZoom = Math.max(1, Number((this.previewZoom - 0.25).toFixed(2)));
  }

  @HostListener('document:keydown', ['$event'])
  handlePreviewKeyboard(event: KeyboardEvent): void {
    if (this.previewIndex === null) return;

    switch (event.key) {
      case 'Escape':
        this.closePreview();
        break;
      case 'ArrowLeft':
        this.previousPreview();
        break;
      case 'ArrowRight':
        this.nextPreview();
        break;
      case '+':
      case '=':
        this.zoomIn();
        break;
      case '-':
        this.zoomOut();
        break;
      case '0':
        this.previewZoom = 1;
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  private navigatePreview(direction: -1 | 1): void {
    if (this.previewIndex === null || this.artworks.length === 0) return;

    const currentArtwork = this.previewArtwork;
    if (!currentArtwork) return;
    const imageCount = currentArtwork.images.length;

    if (direction === 1 && this.previewImageIndex + 1 < imageCount) {
      this.previewImageIndex++;
    } else if (direction === -1 && this.previewImageIndex > 0) {
      this.previewImageIndex--;
    } else {
      this.previewIndex = (this.previewIndex + direction + this.artworks.length) % this.artworks.length;
      const nextImageCount = this.previewArtwork?.images.length ?? 0;
      this.previewImageIndex = direction === 1
        ? 0
        : Math.max(0, nextImageCount - 1);
    }

    this.previewZoom = 1;
  }

  clearDraft(): void {
    this.draftEmailUrl = '';
    this.inquiryStatus = '';
  }

  submitInquiry(inquiryForm: NgForm): void {
    if (inquiryForm.invalid) {
      inquiryForm.form.markAllAsTouched();
      this.inquiryStatus = 'Please correct the highlighted fields.';
      return;
    }

    const body = [
      'Hello Kinoria,',
      '',
      `Name: ${this.inquiry.name.trim()}`,
      `Email: ${this.inquiry.email.trim()}`,
      '',
      'Inquiry:',
      this.inquiry.message.trim()
    ].join('\n');
    const subject = `Kinoria inquiry from ${this.inquiry.name.trim()}`;

    this.draftEmailUrl = `mailto:${this.contactEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    this.openMailDraft(this.draftEmailUrl);
  }

  openMailDraft(url: string): void {
    this.inquiryStatus = 'Your draft is ready. Review it and press Send in your email app.';
    this.navigateToMailDraft(url);
  }

  navigateToMailDraft(url: string): void {
    window.location.href = url;
  }
}

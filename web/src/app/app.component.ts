import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterOutlet } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';

interface Artwork {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  images: string[];
  price: number | null;
  likes: number;
  dislikes: number;
}

type ArtworkRecord = Omit<Artwork, 'images'>;

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, FormsModule],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  readonly contactEmail = 'hiteshchoudhary70@gmail.com';
  artworks: Artwork[] = [];
  selectedFile: File | null = null;
  canShareSelectedFile = false;
  fileError = '';
  draftEmailUrl = '';
  inquiry = { name: '', email: '', message: '' };
  inquiryStatus = '';
  previewIndex: number | null = null;
  previewImageIndex = 0;
  previewZoom = 1;
  private previousBodyOverflow = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadArtworks();
  }

  get previewArtwork(): Artwork | null {
    return this.previewIndex === null ? null : this.artworks[this.previewIndex] ?? null;
  }

  get previewImageUrl(): string {
    return this.previewArtwork?.images[this.previewImageIndex] ?? this.previewArtwork?.imageUrl ?? '';
  }

  ngOnDestroy(): void {
    if (this.previewIndex !== null) {
      document.body.style.overflow = this.previousBodyOverflow;
    }
  }

  loadArtworks(): void {
    this.http.get<ArtworkRecord[]>('/api/artworks').subscribe({
      next: artworks => this.artworks = artworks.map(artwork => {
        const imageUrl = this.sampleArtworkImage(artwork.imageUrl);
        return { ...artwork, imageUrl, images: [imageUrl, imageUrl] };
      }),
      error: () => this.artworks = []
    });
  }

  private sampleArtworkImage(imageUrl: string): string {
    if (imageUrl === 'assets/art1.jpg' || imageUrl === 'assets/sample-peony.svg') {
      return 'assets/sample1.jpeg';
    }
    if (imageUrl === 'assets/art2.jpg' || imageUrl === 'assets/sample-garden.svg') {
      return 'assets/sample2.jpeg';
    }
    return imageUrl;
  }

  react(artwork: Artwork, like: boolean): void {
    const action = like ? 'like' : 'dislike';
    this.http.post<{ likes: number; dislikes: number }>(
      `/api/artworks/${artwork.id}/${action}`,
      {}
    ).subscribe(result => {
      artwork.likes = result.likes;
      artwork.dislikes = result.dislikes;
    });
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

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile = null;
    this.canShareSelectedFile = false;
    this.fileError = '';
    this.clearDraft();

    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !['jpg', 'jpeg', 'png', 'webp', 'pdf'].includes(extension)) {
      this.fileError = 'Choose a JPG, PNG, WEBP, or PDF file.';
      input.value = '';
      return;
    }

    if (file.size > 10_000_000) {
      this.fileError = 'The attachment must be 10 MB or smaller.';
      input.value = '';
      return;
    }

    this.selectedFile = file;
    this.canShareSelectedFile = this.supportsFileSharing(file);
  }

  clearDraft(): void {
    this.draftEmailUrl = '';
    this.inquiryStatus = '';
  }

  submitInquiry(inquiryForm: NgForm): void {
    if (inquiryForm.invalid || this.fileError) {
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
    const fallbackBody = this.selectedFile
      ? `${body}\n\nSelected file: ${this.selectedFile.name}\nPlease attach this file manually before sending.`
      : body;

    this.draftEmailUrl = `mailto:${encodeURIComponent(this.contactEmail)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(fallbackBody)}`;
    this.openMailDraft(this.draftEmailUrl, subject, body);
  }

  supportsFileSharing(file: File): boolean {
    return typeof navigator.share === 'function'
      && typeof navigator.canShare === 'function'
      && navigator.canShare({ files: [file] });
  }

  openMailDraft(url: string, subject: string, body: string): void {
    if (this.selectedFile && this.supportsFileSharing(this.selectedFile)) {
      void this.shareAttachment(this.selectedFile, subject, body, url);
      return;
    }

    this.inquiryStatus = this.selectedFile
      ? 'Your email draft is ready. Attach the selected file manually, then press Send.'
      : 'Your draft is ready. Review it and press Send in your email app.';
    this.navigateToMailDraft(url);
  }

  async shareAttachment(file: File, subject: string, body: string, fallbackUrl: string): Promise<void> {
    this.inquiryStatus = `Choose your email app in the share sheet and confirm ${this.contactEmail} as the recipient.`;
    try {
      await navigator.share({
        files: [file],
        title: subject,
        text: `To: ${this.contactEmail}\n\n${body}`
      });
      this.inquiryStatus = 'Sharing finished. Check your email app, confirm the draft, and press Send.';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        this.inquiryStatus = 'Sharing was canceled. Use the email draft link below and attach the file manually.';
        return;
      }

      this.inquiryStatus = 'File sharing is unavailable. Opening an email draft; attach the file manually.';
      this.navigateToMailDraft(fallbackUrl);
    }
  }

  navigateToMailDraft(url: string): void {
    window.location.href = url;
  }
}

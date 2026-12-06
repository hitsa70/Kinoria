import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterOutlet } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';

interface Artwork {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  price: number | null;
  likes: number;
  dislikes: number;
}

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, FormsModule],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  readonly contactEmail = 'hiteshchoudhary70@gmail.com';
  artworks: Artwork[] = [];
  selectedFile: File | null = null;
  canShareSelectedFile = false;
  fileError = '';
  draftEmailUrl = '';
  inquiry = { name: '', email: '', message: '' };
  inquiryStatus = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadArtworks();
  }

  loadArtworks(): void {
    this.http.get<Artwork[]>('/api/artworks').subscribe({
      next: artworks => this.artworks = artworks.map(artwork => ({
        ...artwork,
        imageUrl: this.sampleArtworkImage(artwork.imageUrl)
      })),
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

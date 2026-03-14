import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { DeckService } from '../../core/services/deck.service';

@Component({
  standalone: true,
  selector: 'app-new-deck',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="new-deck-container">
      <h1>Create a New Deck</h1>

      <div class="source-selector">
        <button
          (click)="setSourceType('text')"
          [class.active]="sourceType === 'text'"
          class="source-btn"
        >
          📝 Paste Notes
        </button>
        <button
          (click)="setSourceType('pdf')"
          [class.active]="sourceType === 'pdf'"
          class="source-btn"
        >
          📄 Upload PDF
        </button>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="deck-form">
        <div class="form-group">
          <label for="title">Deck Title</label>
          <input id="title" type="text" formControlName="title" placeholder="e.g. Biology Chapter 3" />
          <span class="error" *ngIf="form.get('title')?.invalid && form.get('title')?.touched">
            Title is required
          </span>
        </div>

        <!-- Text Input Tab -->
        <div *ngIf="sourceType === 'text'" class="form-group">
          <label for="text">Paste your study notes here</label>
          <textarea
            id="text"
            rows="10"
            formControlName="text"
            placeholder="Paste your study materials here. The AI will generate flashcards from this content..."
          ></textarea>
          <span class="error" *ngIf="form.get('text')?.invalid && form.get('text')?.touched">
            <span *ngIf="form.get('text')?.errors?.['required']">Content is required</span>
            <span *ngIf="form.get('text')?.errors?.['minlength']">
              Please provide at least 10 characters
            </span>
          </span>
          <span class="char-count">{{ (form.get('text')?.value?.length || 0) }} characters</span>
        </div>

        <!-- PDF Upload Tab -->
        <div *ngIf="sourceType === 'pdf'" class="form-group">
          <label for="file">Select PDF file</label>
          <div class="file-input-wrapper">
            <input
              id="file"
              type="file"
              accept=".pdf"
              formControlName="file"
              (change)="onFileSelected($event)"
              class="file-input"
            />
            <div class="file-input-label">
              <span *ngIf="!selectedFile">📤 Click to choose a PDF or drag and drop</span>
              <span *ngIf="selectedFile">✓ {{ selectedFile.name }}</span>
            </div>
          </div>
          <span class="error" *ngIf="form.get('file')?.invalid && form.get('file')?.touched">
            A PDF file is required
          </span>
          <p class="file-info">Max file size: 10MB</p>
        </div>

        <!-- Upload Progress -->
        <div *ngIf="uploadProgress > 0 && uploadProgress < 100" class="progress-section">
          <p>Uploading... {{ uploadProgress | number : '0.0-0' }}%</p>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="uploadProgress"></div>
          </div>
        </div>

        <button type="submit" [disabled]="form.invalid || loading" class="btn btn-primary">
          <span *ngIf="!loading">✨ Generate Flashcards</span>
          <span *ngIf="loading && sourceType === 'text'">Creating…</span>
          <span *ngIf="loading && sourceType === 'pdf'">Processing…</span>
        </button>
      </form>

      <p *ngIf="error" class="error-message">{{ error }}</p>

      <div class="info-section">
        <h3>💡 How it works</h3>
        <ul>
          <li>Paste your study notes or upload a PDF</li>
          <li>Our AI analyzes your content</li>
          <li>Generates high-quality flashcards automatically</li>
          <li>Start studying immediately!</li>
        </ul>
      </div>
    </div>
  `,
  styles: `
    .new-deck-container {
      max-width: 700px;
      margin: 0 auto;
      padding: 2rem;
    }

    h1 {
      font-size: 2rem;
      color: #333;
      margin-bottom: 2rem;
    }

    .source-selector {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .source-btn {
      flex: 1;
      padding: 1rem;
      border: 2px solid #e0e0e0;
      background: white;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 600;
      transition: all 0.3s;
      color: #333;
    }

    .source-btn:hover {
      border-color: #667eea;
      background-color: #f8f9fa;
    }

    .source-btn.active {
      border-color: #667eea;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .deck-form {
      background-color: #f8f9fa;
      padding: 2rem;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group:last-of-type:not(:has(~ .progress-section)) {
      margin-bottom: 0;
    }

    label {
      display: block;
      font-weight: 600;
      color: #333;
      margin-bottom: 0.5rem;
    }

    input[type='text'],
    textarea {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 1rem;
      font-family: inherit;
      transition: border-color 0.3s;
    }

    input[type='text']:focus,
    textarea:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    textarea {
      resize: vertical;
    }

    .char-count {
      display: block;
      font-size: 0.85rem;
      color: #999;
      margin-top: 0.5rem;
    }

    .file-input-wrapper {
      position: relative;
      margin-top: 0.5rem;
    }

    .file-input {
      display: none;
    }

    .file-input-label {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      border: 2px dashed #ddd;
      border-radius: 6px;
      background-color: white;
      cursor: pointer;
      transition: all 0.3s;
      font-weight: 600;
      color: #999;
    }

    .file-input-wrapper:hover .file-input-label {
      border-color: #667eea;
      background-color: #f8f9fa;
      color: #667eea;
    }

    .file-input-label span {
      pointer-events: none;
    }

    .file-info {
      font-size: 0.85rem;
      color: #999;
      margin-top: 0.5rem;
    }

    .error {
      display: block;
      color: #ff6b6b;
      font-size: 0.85rem;
      margin-top: 0.5rem;
    }

    .progress-section {
      margin: 1.5rem 0;
      padding: 1rem;
      background-color: white;
      border-radius: 6px;
      border: 1px solid #e0e0e0;
    }

    .progress-section p {
      margin: 0 0 0.75rem 0;
      color: #333;
      font-weight: 600;
    }

    .progress-bar {
      width: 100%;
      height: 6px;
      background-color: #e0e0e0;
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea, #764ba2);
      transition: width 0.3s ease;
    }

    .btn {
      width: 100%;
      padding: 1rem;
      border: none;
      border-radius: 8px;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      margin-top: 1rem;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .error-message {
      color: #ff6b6b;
      background-color: #ffe0e0;
      border: 1px solid #ffb3b3;
      padding: 1rem;
      border-radius: 6px;
      margin-top: 1rem;
    }

    .info-section {
      background-color: #f0f4ff;
      border: 1px solid #e0e6ff;
      border-radius: 8px;
      padding: 1.5rem;
      margin-top: 2rem;
    }

    .info-section h3 {
      margin: 0 0 1rem 0;
      color: #333;
    }

    .info-section ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .info-section li {
      padding: 0.5rem 0;
      color: #555;
    }

    .info-section li:before {
      content: '✓ ';
      color: #667eea;
      font-weight: 600;
      margin-right: 0.5rem;
    }
  `,
})
export class NewDeckComponent {
  private readonly fb = inject(FormBuilder);
  private readonly deckService = inject(DeckService);
  private readonly router = inject(Router);

  sourceType: 'text' | 'pdf' = 'text';
  loading = false;
  error = '';
  uploadProgress = 0;
  selectedFile: File | null = null;

  readonly form = this.fb.group({
    title: ['', [Validators.required]],
    text: ['', [Validators.required, Validators.minLength(10)]],
    file: [null as File | null],
  });

  constructor() {
    this.updateValidators();
  }

  setSourceType(type: 'text' | 'pdf') {
    this.sourceType = type;
    this.uploadProgress = 0;
    this.selectedFile = null;
    this.updateValidators();
  }

  private updateValidators() {
    const textControl = this.form.get('text');
    const fileControl = this.form.get('file');

    if (this.sourceType === 'text') {
      textControl?.setValidators([Validators.required, Validators.minLength(10)]);
      fileControl?.setValidators([]);
    } else {
      textControl?.setValidators([]);
      fileControl?.setValidators([Validators.required]);
    }

    textControl?.updateValueAndValidity({ emitEvent: false });
    fileControl?.updateValueAndValidity({ emitEvent: false });
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      if (file.type !== 'application/pdf') {
        this.error = 'Please select a PDF file';
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        this.error = 'File size must be less than 10MB';
        return;
      }

      this.selectedFile = file;
      this.error = '';
      this.form.get('file')?.setValue(file);
    }
  }

  async onSubmit() {
    if (this.form.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.error = '';
    this.uploadProgress = 0;

    const title = this.form.value.title;

    try {
      if (this.sourceType === 'text') {
        const text = this.form.value.text;
        await this.deckService.createDeckFromText(title!, text!);
      } else {
        const file = this.selectedFile;
        if (!file) {
          this.error = 'Please select a file';
          return;
        }
        await this.deckService.createDeckFromPDF(title!, file, progress => {
          this.uploadProgress = progress;
        });
      }

      await this.router.navigate(['/']);
    } catch (err: any) {
      this.error = err?.message ?? 'Failed to create deck';
    } finally {
      this.loading = false;
      this.uploadProgress = 0;
    }
  }
}


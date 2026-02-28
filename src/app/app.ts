import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';

import { NoteService } from './services/note.service';
import { Note, NoteDetail } from './models/note.model';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    DatePipe
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  private readonly noteService = inject(NoteService);
  private readonly fb = inject(FormBuilder);

  readonly notes = signal<Note[]>([]);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly detailLoading = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly selectedNote = signal<NoteDetail | null>(null);

  readonly noteForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    content: ['', [Validators.required]]
  });

  readonly hasNotes = computed(() => this.notes().length > 0);

  constructor() {
    this.loadNotes();
  }

  loadNotes(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.noteService
      .getAllNotes()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.notes.set(response.data ?? []);
          const activeDetail = this.selectedNote();
          if (activeDetail) {
            const stillExists = (response.data ?? []).some((note) => note.id === activeDetail.id);
            if (!stillExists) {
              this.selectedNote.set(null);
            }
          }
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.extractErrorMessage(error, 'Gagal mengambil notes'));
        }
      });
  }

  submitNote(): void {
    this.successMessage.set('');
    this.errorMessage.set('');

    if (this.noteForm.invalid) {
      this.noteForm.markAllAsTouched();
      return;
    }

    const payload = {
      title: this.noteForm.controls.title.value.trim(),
      content: this.noteForm.controls.content.value.trim()
    };

    if (!payload.title || !payload.content) {
      this.errorMessage.set('Title dan Content tidak boleh kosong');
      return;
    }

    this.submitting.set(true);
    this.noteService
      .createNote(payload)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          this.successMessage.set(response.message || 'Note berhasil ditambahkan');
          this.noteForm.reset();
          this.loadNotes();
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.extractErrorMessage(error, 'Gagal menambahkan note'));
        }
      });
  }

  removeNote(id: number): void {
    const isConfirmed = window.confirm(`Apakah kamu yakin untuk menghapus note dengan ID ${id} ini?`);
    if (!isConfirmed) {
      return;
    }

    this.successMessage.set('');
    this.errorMessage.set('');

    this.noteService.deleteNote(id).subscribe({
      next: (response) => {
        this.successMessage.set(response?.message || 'Note berhasil dihapus');
        if (this.selectedNote()?.id === id) {
          this.selectedNote.set(null);
        }
        this.loadNotes();
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.extractErrorMessage(error, 'Gagal menghapus note'));
      }
    });
  }

  showDetail(id: number): void {
    this.errorMessage.set('');
    this.detailLoading.set(true);

    this.noteService
      .getNoteById(id)
      .pipe(finalize(() => this.detailLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.selectedNote.set(response.data);
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.extractErrorMessage(error, 'Gagal mengambil detail note'));
        }
      });
  }

  private extractErrorMessage(error: unknown, fallback: string): string {
    if (
      typeof error === 'object' &&
      error !== null &&
      'error' in error &&
      typeof (error as { error?: unknown }).error === 'object'
    ) {
      const errorBody = (error as { error?: { message?: string } }).error;
      return errorBody?.message || fallback;
    }

    return fallback;
  }
}
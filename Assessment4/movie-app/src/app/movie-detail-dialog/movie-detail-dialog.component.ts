import { Component, Inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-movie-detail-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, FormsModule],
  templateUrl: './movie-detail-dialog.component.html',
  styleUrls: ['./movie-detail-dialog.component.scss'],
})
export class MovieDetailDialogComponent {
  editMode: boolean = false;
  editData: any = {};

  constructor(
    public dialogRef: MatDialogRef<MovieDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  enableEdit() {
    this.editMode = true;
    this.editData = { ...this.data };
  }

  cancelEdit() {
    this.editMode = false;
    this.editData = {};
  }

  saveEdit() {
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined'
    ) {
      const cached = window.localStorage.getItem('movies');
      let movies: any[] = [];
      if (cached) {
        try {
          movies = JSON.parse(cached);
        } catch {}
      }
      const idx = movies.findIndex((m: any) => m.imdbID === this.data.imdbID);
      if (idx !== -1) {
        movies[idx] = { ...movies[idx], ...this.editData };
        window.localStorage.setItem('movies', JSON.stringify(movies));
        Object.assign(this.data, this.editData);
      }
    }
    this.editMode = false;
    this.editData = {};
  }

  getStarCount(): number {
    if (!this.data?.imdbRating || this.data.imdbRating === 'N/A') return 0;
    const rating = parseFloat(this.data.imdbRating);
    if (isNaN(rating)) return 0;
    return Math.round((rating / 10) * 5);
  }
}

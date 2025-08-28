import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MovieDetailDialogComponent } from '../movie-detail-dialog/movie-detail-dialog.component';

@Component({
  selector: 'app-search-results',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatDialogModule,
    MovieDetailDialogComponent,
  ],
  templateUrl: './search-results.component.html',
  styleUrls: ['./search-results.component.scss'],
})
export class SearchResultsComponent {
  @Input() movies: any[] = [];

  constructor(private dialog: MatDialog) {}

  get filteredMovies() {
    return (this.movies || []).filter(
      (m) =>
        m.Poster && m.Poster !== 'N/A' && (m.Type ? m.Type === 'movie' : true)
    );
  }

  openMovieDialog(movie: any) {
    this.dialog.open(MovieDetailDialogComponent, {
      data: movie,
      width: '500px',
      maxWidth: '98vw',
    });
  }

  getStarCount(movie: any): number {
    if (!movie?.imdbRating || movie.imdbRating === 'N/A') return 0;
    const rating = parseFloat(movie.imdbRating);
    if (isNaN(rating)) return 0;
    return Math.round((rating / 10) * 5);
  }
}

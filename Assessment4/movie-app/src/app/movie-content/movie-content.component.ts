import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputComponent } from '../input/input.component';
import { SearchDetailComponent } from '../search-detail/search-detail.component';
import { SearchNotFoundComponent } from '../search-not-found/search-not-found.component';
import { SearchResultsComponent } from '../search-results/search-results.component';
import { SearchSkeletonComponent } from '../search-skeleton/search-skeleton.component';

@Component({
  selector: 'app-movie-content',
  standalone: true,
  imports: [
    CommonModule,
    InputComponent,
    SearchDetailComponent,
    SearchNotFoundComponent,
    SearchResultsComponent,
    SearchSkeletonComponent,
  ],
  templateUrl: './movie-content.component.html',
  styleUrls: ['./movie-content.component.scss'],
})
export class MovieContentComponent {
  @Input() selectedGenre: string = 'All';
  @Input() movies: any[] = [];
  @Input() onSearchHandler: (term: string) => void = () => {};

  get filteredMovies() {
    if (!this.movies) return [];
    if (!this.selectedGenre || this.selectedGenre === 'All') {
      return this.movies;
    }
    // Filter movies by genre (case-insensitive, partial match)
    return this.movies.filter(
      (movie) =>
        movie.Genre &&
        movie.Genre.toLowerCase().includes(this.selectedGenre.toLowerCase())
    );
  }

  onSearch(term: string) {
    if (this.onSearchHandler) {
      this.onSearchHandler(term);
    }
  }
}

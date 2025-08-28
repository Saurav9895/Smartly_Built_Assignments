import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MovieContentComponent } from '../movie-content/movie-content.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MovieContentComponent,
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit {
  movies: any[] = [];
  genres: string[] = [
    'All',
    'Action',
    'Comedy',
    'Drama',
    'Horror',
    'Sci-Fi',
    'Romance',
  ];
  selectedGenre: string = 'All';

  constructor(private http: HttpClient) {}

  async ngOnInit() {
    // On init, try to load from localStorage, otherwise fetch from API and cache
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined'
    ) {
      const cached = window.localStorage.getItem('movies');
      if (cached && cached !== '[]') {
        this.movies = JSON.parse(cached);
        return;
      }
    }
    await this.fetchAndCacheAllMovies();
  }

  async fetchAndCacheAllMovies() {
    // Fetch all movies using search terms, cache in localStorage
    const apiUrl = environment.apiUrl;
    const apiKey = environment.apiKey;
    const searchTerms = [
      'star',
      'man',
      'love',
      'life',
      'war',
      'night',
      'day',
      'girl',
      'boy',
      'dark',
      'light',
      'death',
      'king',
      'queen',
      'city',
      'world',
      'dream',
      'fire',
      'blood',
      'power',
      'lost',
      'game',
      'road',
      'moon',
      'sea',
      'sky',
      'dog',
      'cat',
      'ring',
      'secret',
      'code',
      'run',
      'gun',
      'red',
      'blue',
      'green',
      'black',
      'white',
    ];
    const detailUrl = (id: string) => `${apiUrl}?apikey=${apiKey}&i=${id}`;
    let allMovies: any[] = [];
    for (const term of searchTerms) {
      try {
        const res: any = await this.http
          .get(`${apiUrl}?apikey=${apiKey}&s=${encodeURIComponent(term)}`)
          .toPromise();
        if (res && res.Response === 'True' && res.Search) {
          allMovies = allMovies.concat(res.Search);
        }
      } catch {}
    }
    // Deduplicate
    const uniqueMovies = Array.from(
      new Map(allMovies.map((m) => [m.imdbID, m])).values()
    );
    // Fetch details
    let fullDetails: any[] = [];
    try {
      fullDetails = await Promise.all(
        uniqueMovies.map((movie: any) =>
          this.http.get(detailUrl(movie.imdbID)).toPromise()
        )
      );
    } catch {}
    let filtered = (fullDetails || []).filter(
      (m) =>
        m &&
        m.Poster &&
        m.Poster !== 'N/A' &&
        (m.Type ? m.Type === 'movie' : true)
    );
    this.movies = filtered;
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined'
    ) {
      window.localStorage.setItem('movies', JSON.stringify(this.movies));
    }
  }

  selectGenre(genre: string) {
    this.selectedGenre = genre;
    // Only use localStorage data
    let localMovies: any[] = [];
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined'
    ) {
      const cached = window.localStorage.getItem('movies');
      if (cached) {
        localMovies = JSON.parse(cached);
      }
    }
    if (!localMovies.length) {
      this.movies = [];
      return;
    }
    // Genre filter
    let filtered = localMovies;
    if (genre !== 'All') {
      filtered = filtered.filter(
        (m) =>
          m.Genre &&
          m.Genre.split(',')
            .map((g: string) => g.trim().toLowerCase())
            .includes(genre.toLowerCase())
      );
    }
    this.movies = filtered;
  }

  searchMovies(term: string) {
    // If search is cleared, restore previous state from localStorage
    if (!term || term.trim() === '') {
      if (
        typeof window !== 'undefined' &&
        typeof window.localStorage !== 'undefined'
      ) {
        const storedMovies = window.localStorage.getItem('movies');
        if (storedMovies) {
          this.movies = JSON.parse(storedMovies);
        }
      }
      return;
    }
    // Only use localStorage data
    let localMovies: any[] = [];
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined'
    ) {
      const cached = window.localStorage.getItem('movies');
      if (cached) {
        localMovies = JSON.parse(cached);
      }
    }
    if (localMovies.length > 0) {
      // Filter local movies by title
      const filtered = localMovies.filter(
        (m) => m.Title && m.Title.toLowerCase().includes(term.toLowerCase())
      );
      this.movies = filtered;
      return;
    }
    // If nothing in localStorage, show nothing
    this.movies = [];
  }
}

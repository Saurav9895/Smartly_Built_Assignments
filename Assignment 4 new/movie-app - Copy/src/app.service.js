"use strict";

var app = angular.module("movieDB");

app.service("genreService", function () {
  var genre = {};

  this.setGenre = function (genreSelected) {
    genre = genreSelected;
  };

  this.getGenre = function () {
    return genre;
  };
});

app.service("movieTitle", [
  function () {
    var movieTitle = "";

    this.setMovieTitle = function (movieName) {
      movieTitle = movieName;
    };

    this.getMovieTitle = function () {
      return movieTitle;
    };
  },
]);

app.service("MovieService", function ($http) {
  var self = this;

  // Search movies by title
  this.searchMovies = function (title, page = 1) {
    var params = {
      apikey: window.environment.apiKey,
      s: title,
      type: "movie",
      page: page,
    };

    return $http.get(window.environment.apiUrl, {
      params: params,
    });
  };

  // Get movie details by IMDB ID
  this.getMovieDetails = function (imdbId) {
    var params = {
      apikey: window.environment.apiKey,
      i: imdbId,
      plot: "full",
    };

    return $http.get(window.environment.apiUrl, {
      params: params,
    });
  };

  // Get movies by genre (OMDB doesn't have direct genre search, so we'll use search with genre filter)
  this.getMoviesByGenre = function (genre, page = 1) {
    // Handle both string and object genre parameters
    var searchTerm;
    if (typeof genre === "object" && genre.genre) {
      // If genre is an object like {genre: "action"}, extract the genre value
      searchTerm = genre.genre;
      console.log(
        "Genre object received:",
        genre,
        "Using search term:",
        searchTerm
      );
    } else {
      // If genre is a string, use it directly
      searchTerm = genre;
      console.log(
        "Genre string received:",
        genre,
        "Using search term:",
        searchTerm
      );
    }

    var params = {
      apikey: window.environment.apiKey,
      s: searchTerm,
      type: "movie",
      page: page,
    };

    console.log("Making API call with params:", params);
    return $http.get(window.environment.apiUrl, {
      params: params,
    });
  };

  // Get popular movies (OMDB doesn't have popular movies endpoint, so we'll use search with common terms)
  this.getPopularMovies = function (page = 1) {
    var params = {
      apikey: window.environment.apiKey,
      s: "movie",
      type: "movie",
      page: page,
    };

    return $http.get(window.environment.apiUrl, {
      params: params,
    });
  };

  // Get all available genres (using fixed genres as requested)
  this.getGenres = function () {
    var fixedGenres = [
      { id: "drama", name: "Drama" },
      { id: "horror", name: "Horror" },
      { id: "crime", name: "Crime" },
      { id: "action", name: "Action" },
      { id: "adventure", name: "Adventure" },
      { id: "comedy", name: "Comedy" },
      { id: "romance", name: "Romance" },
      { id: "sci-fi", name: "Sci-Fi" },
    ];

    // Return a promise to maintain consistency with the component
    return Promise.resolve({ data: { genres: fixedGenres } });
  };
});

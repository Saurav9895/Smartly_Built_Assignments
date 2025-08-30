"use strict";

angular.module("movieList").component("movieList", {
  templateUrl: "movie-list/movie-list.template.html",
  controller: [
    "$http",
    "$scope",
    "$timeout",
    "$q",
    function MovieListController($http, $scope, $timeout, $q) {
      var self = this;

      // API Configuration
      const API_URL = "http://www.omdbapi.com/";
      const API_KEY = "245df630";

      // Component state
      self.movies = [];
      self.orderProp = "year";
      self.query = "";
      self.searchQuery = "";
      self.selectedGenre = "all";
      self.loading = false;
      self.error = null;
      self.currentPage = 1;
      self.totalResults = 0;
      self.hasMoreMovies = true;
      self.isLoadingMore = false;
      self.searchTimeout = null;
      self.editingMovie = null;
      self.originalMovie = null;
      self.showEditModal = false;
      self.selectedMovie = null;
      self.showDetailModal = false;

      // Define available genres
      self.genres = [
        { id: "all", name: "ALL" },
        { id: "action", name: "ACTION" },
        { id: "crime", name: "CRIME" },
        { id: "drama", name: "DRAMA" },
        { id: "mystery", name: "MYSTERY" },
        { id: "sci-fi", name: "SCI-FI" },
        { id: "adventure", name: "ADVENTURE" },
      ];

      // Search movies with pagination
      self.searchMovies = function (isLoadMore = false) {
        if (isLoadMore) {
          self.isLoadingMore = true;
        } else {
          self.loading = true;
          self.currentPage = 1;
          self.movies = [];
          self.hasMoreMovies = true;
        }

        self.error = null;

        let searchTerm = self.searchQuery.trim() || self.getGenreSearchTerm();

        // Check localStorage first
        const cachedData = self.getSearchResultsFromCache(
          searchTerm,
          self.currentPage
        );

        if (cachedData && !isLoadMore) {
          // Use cached data if available
          self.movies = cachedData.movies || [];
          self.totalResults = cachedData.totalResults || 0;
          self.hasMoreMovies = cachedData.hasMoreMovies || false;
          self.loading = false;
          self.sortMovies();
          return;
        }

        const params = {
          apikey: API_KEY,
          s: searchTerm,
          type: "movie",
          page: self.currentPage,
        };

        $http
          .get(API_URL, { params: params })
          .then(function (response) {
            self.loading = false;
            self.isLoadingMore = false;

            if (response.data.Response === "True") {
              const newMovies = response.data.Search || [];
              self.totalResults = parseInt(response.data.totalResults) || 0;

              // Fetch detailed information for each movie
              const moviePromises = newMovies.map(function (movie) {
                return self.getMovieDetails(movie.imdbID);
              });

              // Wait for all movie details to be fetched
              $q.all(moviePromises).then(function (detailedMovies) {
                const validMovies = detailedMovies.filter(
                  (movie) => movie !== null
                );

                if (isLoadMore) {
                  self.movies = self.movies.concat(validMovies);
                } else {
                  self.movies = validMovies;
                }

                // Check if there are more movies to load
                self.hasMoreMovies = self.movies.length < self.totalResults;

                // Cache the search results in localStorage
                const searchResultsData = {
                  searchResults: {
                    [`${searchTerm}_${self.currentPage}`]: {
                      movies: self.movies,
                      totalResults: self.totalResults,
                      hasMoreMovies: self.hasMoreMovies,
                      searchTerm: searchTerm,
                      page: self.currentPage,
                    },
                  },
                };
                self.saveToLocalStorage(searchResultsData);

                // Update order
                self.sortMovies();
              });
            } else {
              if (!isLoadMore) {
                self.movies = [];
              }
              self.hasMoreMovies = false;
              self.error = response.data.Error || "No movies found";
            }
          })
          .catch(function (error) {
            self.loading = false;
            self.isLoadingMore = false;
            self.error = "Error fetching movies. Please try again.";
            console.error("API Error:", error);
          });
      };

      // Get movie details by IMDB ID
      self.getMovieDetails = function (imdbID) {
        if (!imdbID) return $q.reject("No IMDB ID provided");

        // Check localStorage first for individual movie details
        const cachedMovie = self.getMovieDetailsFromCache(imdbID);

        if (cachedMovie) {
          return $q.resolve(cachedMovie);
        }

        const params = {
          apikey: API_KEY,
          i: imdbID,
          plot: "short",
        };

        return $http
          .get(API_URL, { params: params })
          .then(function (response) {
            if (response.data.Response === "True") {
              const movieData = {
                id: response.data.imdbID,
                name: response.data.Title,
                snippet: response.data.Plot,
                imageUrl:
                  response.data.Poster !== "N/A"
                    ? response.data.Poster
                    : "https://via.placeholder.com/300x450?text=No+Poster",
                year: response.data.Year,
                rating: response.data.imdbRating,
                genre: response.data.Genre,
                director: response.data.Director,
                actors: response.data.Actors,
              };

              // Cache individual movie details
              const movieDetailsData = {
                movieDetails: {
                  [imdbID]: movieData,
                },
              };
              self.saveToLocalStorage(movieDetailsData);

              return movieData;
            }
            return null;
          })
          .catch(function (error) {
            console.error("Error fetching movie details:", error);
            return null;
          });
      };

      // Load more movies (for infinite scroll)
      self.loadMoreMovies = function () {
        if (self.hasMoreMovies && !self.isLoadingMore && !self.loading) {
          self.currentPage++;
          self.searchMovies(true);
        }
      };

      // Edit movie
      self.editMovie = function (movie) {
        self.originalMovie = { ...movie };
        self.editingMovie = { ...movie };
        self.showEditModal = true;

        // Close detail modal if it's open
        if (self.showDetailModal) {
          self.closeMovieDetails();
        }
      };

      // Save edited movie
      self.saveEditedMovie = function () {
        if (self.editingMovie) {
          // Basic validation
          if (!self.editingMovie.name || !self.editingMovie.year) {
            alert("Title and Year are required fields");
            return;
          }

          // Validate year
          const year = parseInt(self.editingMovie.year);
          if (
            isNaN(year) ||
            year < 1900 ||
            year > new Date().getFullYear() + 5
          ) {
            alert(
              "Please enter a valid year between 1900 and " +
                (new Date().getFullYear() + 5)
            );
            return;
          }

          // Validate rating
          const rating = parseFloat(self.editingMovie.rating);
          if (isNaN(rating) || rating < 0 || rating > 10) {
            alert("Please enter a valid rating between 0 and 10");
            return;
          }

          // Find the movie in the array and update it
          const movieIndex = self.movies.findIndex(
            (m) => m.id === self.editingMovie.id
          );
          if (movieIndex !== -1) {
            self.movies[movieIndex] = { ...self.editingMovie };

            // Update the filtered movies as well
            self.sortMovies();

            // Update the movie in localStorage cache
            const movieDetailsData = {
              movieDetails: {
                [self.editingMovie.id]: { ...self.editingMovie },
              },
            };
            self.saveToLocalStorage(movieDetailsData);
          }

          // Close the modal
          self.closeEditModal();
        }
      };

      // Cancel editing
      self.cancelEdit = function () {
        // Restore original values
        if (self.originalMovie) {
          self.editingMovie = { ...self.originalMovie };
        }
        self.closeEditModal();
      };

      // Reset editing to original values
      self.resetEdit = function () {
        if (self.originalMovie) {
          self.editingMovie = { ...self.originalMovie };
        }
      };

      // Close edit modal
      self.closeEditModal = function () {
        self.showEditModal = false;
        self.editingMovie = null;
      };

      // Show movie details modal
      self.showMovieDetails = function (movie) {
        self.selectedMovie = movie;
        self.showDetailModal = true;
      };

      // Close movie details modal
      self.closeMovieDetails = function () {
        self.showDetailModal = false;
        self.selectedMovie = null;
      };

      // Get search term based on selected genre
      self.getGenreSearchTerm = function () {
        const genreTerms = {
          all: "movie",
          action: "action movie",
          crime: "crime movie",
          drama: "drama movie",
          mystery: "mystery movie",
          "sci-fi": "sci-fi movie",
          adventure: "adventure movie",
        };
        return genreTerms[self.selectedGenre] || "movie";
      };

      // Sort movies by selected property
      self.sortMovies = function () {
        if (self.orderProp === "year") {
          self.movies.sort(function (a, b) {
            return parseInt(b.year) - parseInt(a.year);
          });
        } else if (self.orderProp === "rating") {
          self.movies.sort(function (a, b) {
            return parseFloat(b.rating) - parseFloat(a.rating);
          });
        } else if (self.orderProp === "name") {
          self.movies.sort(function (a, b) {
            return a.name.localeCompare(b.name);
          });
        }
      };

      // Genre selection handler
      self.selectGenre = function (genreId) {
        self.selectedGenre = genreId;
        self.currentPage = 1;
        self.movies = [];
        self.hasMoreMovies = true;
        self.searchMovies();
      };

      // Get filtered movies based on selected genre
      self.getFilteredMovies = function () {
        if (self.selectedGenre === "all") {
          return self.movies;
        }

        return self.movies.filter(function (movie) {
          if (!movie.genre) return false;

          // Check if the movie's genre contains the selected genre
          var movieGenres = movie.genre.toLowerCase().split(", ");
          var selectedGenre = self.selectedGenre.toLowerCase();

          return movieGenres.some(function (genre) {
            return genre.trim() === selectedGenre;
          });
        });
      };

      // Watch for search query changes with debouncing
      self.$onInit = function () {
        // Clear expired cache on initialization
        self.clearExpiredCache();

        // Load initial movies
        self.searchMovies();

        // Watch for search query changes
        $scope.$watch(
          function () {
            return self.searchQuery;
          },
          function (newVal, oldVal) {
            if (newVal !== oldVal) {
              // Clear previous timeout
              if (self.searchTimeout) {
                $timeout.cancel(self.searchTimeout);
              }

              // Set new timeout for debounced search
              self.searchTimeout = $timeout(function () {
                self.currentPage = 1;
                self.movies = [];
                self.hasMoreMovies = true;
                self.searchMovies();
              }, 500);
            }
          }
        );
      };

      // Clean up on destroy
      self.$onDestroy = function () {
        if (self.searchTimeout) {
          $timeout.cancel(self.searchTimeout);
        }
      };

      // LocalStorage helper functions - Single Object Approach
      self.saveToLocalStorage = function (data) {
        try {
          // Get existing cache or create new one
          const existingCache = self.getFromLocalStorage();
          const updatedCache = {
            ...existingCache,
            ...data,
            lastUpdated: Date.now(),
          };

          localStorage.setItem("movieCache", JSON.stringify(updatedCache));
        } catch (error) {
          console.warn("Could not save to localStorage:", error);
        }
      };

      self.getFromLocalStorage = function () {
        try {
          const cached = localStorage.getItem("movieCache");
          if (!cached) return null;

          const data = JSON.parse(cached);
          const now = Date.now();
          const lastUpdated = data.lastUpdated || 0;

          // Cache expires after 24 hours (24 * 60 * 60 * 1000 milliseconds)
          const cacheExpiry = 24 * 60 * 60 * 1000;

          if (now - lastUpdated > cacheExpiry) {
            // Remove expired cache
            localStorage.removeItem("movieCache");
            return null;
          }

          return data;
        } catch (error) {
          console.warn("Could not read from localStorage:", error);
          return null;
        }
      };

      // Get search results from cache
      self.getSearchResultsFromCache = function (searchTerm, page) {
        const cache = self.getFromLocalStorage();
        if (!cache || !cache.searchResults) return null;

        const cacheKey = `${searchTerm}_${page}`;
        return cache.searchResults[cacheKey] || null;
      };

      // Get movie details from cache
      self.getMovieDetailsFromCache = function (imdbID) {
        const cache = self.getFromLocalStorage();
        if (!cache || !cache.movieDetails) return null;

        return cache.movieDetails[imdbID] || null;
      };

      // Clear expired cache
      self.clearExpiredCache = function () {
        try {
          const cache = self.getFromLocalStorage();
          if (!cache) return;

          const now = Date.now();
          const lastUpdated = cache.lastUpdated || 0;
          const cacheExpiry = 24 * 60 * 60 * 1000;

          if (now - lastUpdated > cacheExpiry) {
            localStorage.removeItem("movieCache");
          }
        } catch (error) {
          console.warn("Error clearing expired cache:", error);
        }
      };

      // Debug function to view current cache (can be removed in production)
      self.viewCache = function () {
        const cache = self.getFromLocalStorage();
        console.log("Current Movie Cache:", cache);
        return cache;
      };
    },
  ],
});

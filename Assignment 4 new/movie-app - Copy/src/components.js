"use strict";

angular.module("movieDB").component("mainpage", {
  templateUrl: "components/mainpage/mainpage.html",
  controller: function (MovieService, $mdDialog, genreService, $scope) {
    this.selectedGenre = "ALL";
    this.searchQuery = "";
    this.movies = [];
    this.genres = [];
    this.loading = false;
    this.genresLoading = false;
    this.error = null;
    this.currentPage = 1;
    this.hasMoreMovies = true;
    this.loadingMore = false;
    this.editingMovie = null;
    this.originalMovie = null;
    this.genreSelected = "ALL";

    this.selectGenre = function (genre) {
      console.log("Genre selected:", genre);
      this.selectedGenre = genre;
      this.currentPage = 1;
      this.hasMoreMovies = true;
      if (typeof genreService !== "undefined") {
        genreService.setGenre(genre);
      }
      console.log("About to load movies for genre:", genre);
      this.loadMoviesByGenre(genre);
      console.log(
        "After loadMoviesByGenre call. Loading:",
        this.loading,
        "Movies count:",
        this.movies.length
      );
    };

    this.searchMovies = function (event) {
      if (event && event.keyCode === 13) {
        this.performSearch();
      }
    };

    this.clearSearch = function () {
      this.searchQuery = "";
      this.error = null;
      this.currentPage = 1;
      this.hasMoreMovies = true;
      this.loadMoviesByGenre("ALL");
    };

    this.loadMoreMovies = function () {
      if (this.loadingMore || !this.hasMoreMovies) return;

      console.log("Loading more movies. Current page:", this.currentPage);

      if (this.searchQuery && this.searchQuery.trim()) {
        // For search results, load more search results
        this.currentPage++;
        console.log("Loading more search results for page:", this.currentPage);

        // Make ONE API call for more search results
        console.log(
          "Making ONE API call for more search results:",
          this.searchQuery,
          "Page:",
          this.currentPage
        );

        MovieService.searchMovies(this.searchQuery, this.currentPage)
          .then(
            function (response) {
              if (response.data.Response === "True" && response.data.Search) {
                // Create movies with basic info from ONE API call
                var newMovies = response.data.Search.map(function (movie) {
                  return {
                    title: movie.Title,
                    year: movie.Year,
                    poster:
                      movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://via.placeholder.com/200x300/cccccc/666666?text=No+Poster",
                    imdbID: movie.imdbID,
                    type: movie.Type,
                    // Set default values for searched movies - ONE API call only
                    genre: "Searched",
                    director: "Unknown",
                    actors: "Unknown",
                    plot: "No plot available.",
                    rating: 3,
                    imdbRating: "N/A",
                  };
                });

                // Append new movies to existing ones
                this.movies = this.movies.concat(newMovies);
                this.hasMoreMovies = newMovies.length >= 10;
                this.loadingMore = false;

                console.log(
                  "More search movies loaded. Total movies:",
                  this.movies.length
                );
              } else {
                this.hasMoreMovies = false;
                console.log("No more search results available");
              }
              this.loadingMore = false;
            }.bind(this)
          )
          .catch(
            function (error) {
              console.error("Error loading more search results:", error);
              this.hasMoreMovies = false;
              this.loadingMore = false;
            }.bind(this)
          );
      } else {
        // For genre-based movies, load more from the same genre
        console.log("Loading more movies for genre:", this.selectedGenre);
        this.loadMoviesByGenre(this.selectedGenre, true);
      }
    };

    this.performSearch = function () {
      if (this.searchQuery && this.searchQuery.trim()) {
        this.loading = true;
        this.error = null;
        this.currentPage = 1;
        this.hasMoreMovies = true;

        console.log("Making ONE API call for search:", this.searchQuery);

        MovieService.searchMovies(this.searchQuery, this.currentPage)
          .then(
            function (response) {
              if (response.data.Response === "True" && response.data.Search) {
                // Create movies with basic info from ONE API call
                // No need for individual movie detail calls
                var newMovies = response.data.Search.map(function (movie) {
                  return {
                    title: movie.Title,
                    year: movie.Year,
                    poster:
                      movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://via.placeholder.com/200x300/cccccc/666666?text=No+Poster",
                    imdbID: movie.imdbID,
                    type: movie.Type,
                    // Set default values for searched movies - ONE API call only
                    genre: "Searched",
                    director: "Unknown",
                    actors: "Unknown",
                    plot: "No plot available.",
                    rating: 3,
                    imdbRating: "N/A",
                  };
                });

                this.movies = newMovies;
                this.hasMoreMovies = newMovies.length >= 10;

                // Save search results to storage
                this.saveSearchResultsToStorage(this.searchQuery, this.movies);

                console.log(
                  "Search completed. Movies loaded:",
                  this.movies.length
                );
              } else {
                this.movies = [];
                this.error = 'No movies found for "' + this.searchQuery + '"';
                this.hasMoreMovies = false;
              }
              this.loading = false;
            }.bind(this)
          )
          .catch(
            function (error) {
              var storedSearchResults = this.getLastSearchResults(
                this.searchQuery
              );
              if (
                storedSearchResults &&
                storedSearchResults.movies &&
                storedSearchResults.movies.length > 0
              ) {
                this.movies = storedSearchResults.movies;
                this.hasMoreMovies = storedSearchResults.movies.length >= 10;
                this.error = null;
              } else {
                this.movies = [];
                this.error =
                  "Search failed. No stored results found for '" +
                  this.searchQuery +
                  "'";
                this.hasMoreMovies = false;
              }
              this.loading = false;
            }.bind(this)
          );
      }
    };

    this.loadMoviesByGenre = function (genre, append = false) {
      console.log(
        "loadMoviesByGenre called with genre:",
        genre,
        "append:",
        append
      );
      if (!append) {
        this.loading = true;
        this.error = null;
        this.currentPage = 1;
        this.hasMoreMovies = true;
        console.log("Loading state set to true for genre:", genre);
      } else {
        this.loadingMore = true;
        console.log("Loading more state set to true for genre:", genre);
      }

      if (genre === "ALL") {
        console.log("Loading ALL movies (popular movies)");
        if (append) {
          this.currentPage++;
        }

        // For ALL movies, we make ONE API call and get basic movie info
        // No need for individual movie detail calls - this is more efficient
        console.log(
          "Making ONE API call for popular movies, Page:",
          this.currentPage
        );

        MovieService.getPopularMovies(this.currentPage)
          .then(
            function (response) {
              console.log("Popular movies response:", response);
              if (response.data.Response === "True" && response.data.Search) {
                var newMovies = response.data.Search.map(function (movie) {
                  return {
                    title: movie.Title,
                    year: movie.Year,
                    poster:
                      movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://via.placeholder.com/200x300/cccccc/666666?text=No+Poster",
                    imdbID: movie.imdbID,
                    type: movie.Type,
                    genre: "Popular",
                    director: "Unknown",
                    actors: "Unknown",
                    plot: "No plot available.",
                    rating: 3,
                    imdbRating: "N/A",
                  };
                });

                console.log(
                  "Movies created for ALL (popular):",
                  "Count:",
                  newMovies.length,
                  "Page:",
                  this.currentPage
                );

                if (append) {
                  this.movies = this.movies.concat(newMovies);
                  console.log(
                    "Appended popular movies. Total movies now:",
                    this.movies.length
                  );
                } else {
                  this.movies = newMovies;
                  console.log(
                    "Replaced with popular movies. Total movies now:",
                    this.movies.length
                  );
                }

                // Check if we have more movies to load
                this.hasMoreMovies = newMovies.length >= 10;
                console.log(
                  "Popular movies loaded. Total movies:",
                  this.movies.length,
                  "Has more movies:",
                  this.hasMoreMovies
                );
              } else {
                if (!append) {
                  this.movies = [];
                }
                this.hasMoreMovies = false;
              }

              if (append) {
                this.loadingMore = false;
              } else {
                this.loading = false;
              }

              console.log(
                "Popular movies section completed. Loading:",
                this.loading,
                "LoadingMore:",
                this.loadingMore
              );
            }.bind(this)
          )
          .catch(
            function (error) {
              console.error("Error in popular movies section:", error);
              if (!append) {
                this.movies = [];
                this.error = "Failed to load popular movies. Please try again.";
              }
              this.hasMoreMovies = false;
              if (append) {
                this.loadingMore = false;
              } else {
                this.loading = false;
              }
              console.log(
                "Popular movies error handled. Loading:",
                this.loading,
                "LoadingMore:",
                this.loadingMore
              );
            }.bind(this)
          );
      } else {
        if (append) {
          this.currentPage++;
          console.log(
            "Loading more movies for genre:",
            genre,
            "Page:",
            this.currentPage
          );
        }

        var genreParams = { genre: genre.toLowerCase() };
        console.log(
          "Making ONE API call for genre:",
          genre,
          "Page:",
          this.currentPage
        );

        MovieService.getMoviesByGenre(genreParams, this.currentPage)
          .then(
            function (response) {
              console.log("Genre API response:", response);
              if (response.data.Response === "True" && response.data.Search) {
                var newMovies = response.data.Search.map(function (movie) {
                  return {
                    title: movie.Title,
                    year: movie.Year,
                    poster:
                      movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://via.placeholder.com/200x300/cccccc/666666?text=No+Poster",
                    imdbID: movie.imdbID,
                    type: movie.Type,
                    genre: genre,
                    director: "Unknown",
                    actors: "Unknown",
                    plot: "No plot available.",
                    rating: 3,
                    imdbRating: "N/A",
                  };
                });

                console.log(
                  "Movies created for genre:",
                  genre,
                  "Count:",
                  newMovies.length,
                  "Page:",
                  this.currentPage
                );

                if (append) {
                  this.movies = this.movies.concat(newMovies);
                  console.log(
                    "Appended movies. Total movies now:",
                    this.movies.length
                  );
                } else {
                  this.movies = newMovies;
                  console.log(
                    "Replaced movies. Total movies now:",
                    this.movies.length
                  );
                }

                // Check if we have more movies to load
                this.hasMoreMovies = newMovies.length >= 10;
                console.log(
                  "Movies array updated. Total movies:",
                  this.movies.length,
                  "Has more movies:",
                  this.hasMoreMovies
                );
              } else {
                console.log(
                  "No movies found for genre:",
                  genre,
                  "Response:",
                  response.data
                );
                if (!append) {
                  this.movies = [];
                }
                this.hasMoreMovies = false;
              }

              if (append) {
                this.loadingMore = false;
                console.log("Loading more set to false for genre:", genre);
              } else {
                this.loading = false;
                console.log("Loading set to false for genre:", genre);
              }
            }.bind(this)
          )
          .catch(
            function (error) {
              console.error("Error loading movies for genre:", genre, error);
              if (!append) {
                this.movies = [];
                this.error =
                  'Failed to load movies for genre "' +
                  genre +
                  '". Please try again.';
              }
              this.hasMoreMovies = false;
              if (append) {
                this.loadingMore = false;
                console.log(
                  "Loading more set to false (error) for genre:",
                  genre
                );
              } else {
                this.loading = false;
                console.log("Loading set to false (error) for genre:", genre);
              }
            }.bind(this)
          );
      }
    };

    this.loadGenres = function () {
      console.log("Loading genres...");
      this.genresLoading = true;
      this.genres = [
        { id: "drama", name: "Drama" },
        { id: "horror", name: "Horror" },
        { id: "crime", name: "Crime" },
        { id: "action", name: "Action" },
        { id: "adventure", name: "Adventure" },
        { id: "comedy", name: "Comedy" },
        { id: "romance", name: "Romance" },
        { id: "sci-fi", name: "Sci-Fi" },
      ];
      this.genresLoading = false;
      console.log("Genres loaded:", this.genres);
    };

    this.$onInit = function () {
      console.log("Component initializing...");
      this.loadGenres();
      var lastSearch = this.getLastSearchResults(this.searchQuery);
      if (lastSearch && lastSearch.movies && lastSearch.movies.length > 0) {
        console.log(
          "Loading last search results:",
          lastSearch.movies.length,
          "movies"
        );
        this.movies = lastSearch.movies;
        this.hasMoreMovies = lastSearch.movies.length >= 10;
      } else {
        console.log("No last search, loading ALL movies");
        this.loadMoviesByGenre("ALL");
      }
      this.setupInfiniteScroll();
      console.log(
        "Component initialized. Movies count:",
        this.movies.length,
        "Loading:",
        this.loading,
        "Movies array:",
        this.movies
      );
    };

    $scope.$on(
      "genreChanged",
      function () {
        this.genreSelected = genreService.getGenre();
        this.loadMoviesByGenre(this.genreSelected);
      }.bind(this)
    );

    $scope.$on(
      "searchMovie",
      function () {
        this.movies = [];
        this.searchByMovieName = this.searchQuery;
        if (!this.searchByMovieName || this.searchByMovieName.trim() === "") {
          this.loadMoviesByGenre(this.genreSelected);
          return;
        }
        this.loading = true;
        MovieService.searchMovies(this.searchByMovieName)
          .then(
            function (response) {
              if (response.data.Response === "True") {
                this.movies = response.data.Search || [];
              } else {
                this.movies = [];
              }
              this.loading = false;
            }.bind(this)
          )
          .catch(
            function (error) {
              this.loading = false;
            }.bind(this)
          );
      }.bind(this)
    );

    this.viewMovieDetails = function (ev, movie) {
      var storedMovie = this.getStoredMovie(movie.imdbID);
      if (storedMovie) {
        this.editingMovie = angular.copy(storedMovie);
      } else {
        this.editingMovie = {
          title: movie.title,
          year: movie.year,
          poster: movie.poster,
          imdbId: movie.imdbID,
          type: movie.type || "movie",
          genre: movie.genre || "Unknown",
          director: movie.director || "Unknown",
          actors: movie.actors || "Unknown",
          plot: movie.plot || "No plot available.",
          rating: movie.rating || 0,
        };
      }
      this.originalMovie = angular.copy(this.editingMovie);

      var mdDialog = this.$mdDialog;
      if (!mdDialog) {
        try {
          mdDialog = angular.element(document.body).injector().get("$mdDialog");
        } catch (e) {
          return;
        }
      }

      try {
        mdDialog
          .show({
            templateUrl: "components/mainpage/edit-movie-dialog.html",
            controller: DialogController,
            locals: {
              editingMovie: this.editingMovie,
              originalMovie: this.originalMovie,
            },
            clickOutsideToClose: true,
            escapeToClose: true,
          })
          .then(
            function (result) {
              if (result) {
                var saveResult = this.saveMovieToStorage(result);
              }
            }.bind(this)
          )
          .catch(function (error) {});
      } catch (error) {}
    };

    this.getSearchedMoviesCollection = function () {
      try {
        var stored = localStorage.getItem("searchedMoviesCollection");
        return stored ? JSON.parse(stored) : {};
      } catch (error) {
        return {};
      }
    };

    this.getEditedMoviesCollection = function () {
      try {
        var stored = localStorage.getItem("editedMoviesCollection");
        return stored ? JSON.parse(stored) : {};
      } catch (error) {
        return {};
      }
    };

    this.getMoviesCollection = function () {
      try {
        var stored = localStorage.getItem("moviesCollection");
        return stored ? JSON.parse(stored) : {};
      } catch (error) {
        return {};
      }
    };

    this.getStoredMovie = function (imdbId) {
      try {
        var editedMoviesCollection = this.getEditedMoviesCollection();
        if (editedMoviesCollection[imdbId]) {
          return editedMoviesCollection[imdbId];
        }
        var searchedMoviesCollection = this.getSearchedMoviesCollection();
        if (searchedMoviesCollection[imdbId]) {
          return searchedMoviesCollection[imdbId];
        }
        var moviesCollection = this.getMoviesCollection();
        if (moviesCollection[imdbId]) {
          return moviesCollection[imdbId];
        }
        return null;
      } catch (error) {
        return null;
      }
    };

    this.saveSearchedMovieToStorage = function (movie) {
      try {
        if (!movie || !movie.imdbID) return false;
        var movieObject = {
          imdbID: movie.imdbID,
          title: movie.title || movie.Title,
          year: movie.year || movie.Year,
          poster: movie.poster || movie.Poster,
          type: movie.type || movie.Type,
          genre: movie.genre || "Unknown",
          director: movie.director || "Unknown",
          actors: movie.actors || "Unknown",
          plot: movie.plot || "No plot available.",
          rating: movie.rating || 0,
          imdbRating: movie.imdbRating || "N/A",
          lastSearched: new Date().toISOString(),
          isSearched: true,
          isEdited: false,
        };
        var searchedMoviesCollection = this.getSearchedMoviesCollection();
        searchedMoviesCollection[movie.imdbID] = movieObject;
        localStorage.setItem(
          "searchedMoviesCollection",
          JSON.stringify(searchedMoviesCollection)
        );
        return true;
      } catch (error) {
        return false;
      }
    };

    this.saveEditedMovieToStorage = function (movie) {
      try {
        if (!movie || !movie.imdbID) return false;
        var movieObject = {
          imdbID: movie.imdbID,
          title: movie.title || movie.Title,
          year: movie.year || movie.Year,
          poster: movie.poster || movie.Poster,
          type: movie.type || movie.Type,
          genre: movie.genre || "Unknown",
          director: movie.director || "Unknown",
          actors: movie.actors || "Unknown",
          plot: movie.plot || "No plot available.",
          rating: movie.rating || 0,
          imdbRating: movie.imdbRating || "N/A",
          lastEdited: new Date().toISOString(),
          isSearched: false,
          isEdited: true,
        };
        var editedMoviesCollection = this.getEditedMoviesCollection();
        editedMoviesCollection[movie.imdbID] = movieObject;
        localStorage.setItem(
          "editedMoviesCollection",
          JSON.stringify(editedMoviesCollection)
        );
        return true;
      } catch (error) {
        return false;
      }
    };

    this.saveMovieToStorage = function (movie) {
      return this.saveSearchedMovieToStorage(movie);
    };

    this.saveSearchResultsToStorage = function (query, movies) {
      try {
        if (!query || !movies || movies.length === 0) return false;
        var searchData = {
          query: query,
          movies: movies,
          timestamp: new Date().toISOString(),
          count: movies.length,
        };
        localStorage.setItem(
          "lastSearch_" + query.toLowerCase().replace(/\s+/g, "_"),
          JSON.stringify(searchData)
        );
        var searchHistory = this.getSearchHistory();
        searchHistory.unshift(searchData);
        if (searchHistory.length > 10) {
          searchHistory = searchHistory.slice(0, 10);
        }
        localStorage.setItem("searchHistory", JSON.stringify(searchHistory));
        return true;
      } catch (error) {
        return false;
      }
    };

    this.updateSearchResultsWithEditedMovie = function (editedMovie) {
      try {
        if (!editedMovie || !editedMovie.imdbID) return false;
        var searchHistory = this.getSearchHistory();
        var updated = false;
        searchHistory.forEach(function (searchData) {
          if (searchData.movies && searchData.movies.length > 0) {
            var movieIndex = searchData.movies.findIndex(function (movie) {
              return movie.imdbID === editedMovie.imdbID;
            });
            if (movieIndex !== -1) {
              searchData.movies[movieIndex] = editedMovie;
              searchData.lastUpdated = new Date().toISOString();
              updated = true;
              var searchKey =
                "lastSearch_" +
                searchData.query.toLowerCase().replace(/\s+/g, "_");
              localStorage.setItem(searchKey, JSON.stringify(searchData));
            }
          }
        });
        if (updated) {
          localStorage.setItem("searchHistory", JSON.stringify(searchHistory));
        }
        return updated;
      } catch (error) {
        return false;
      }
    };

    this.getSearchHistory = function () {
      try {
        var stored = localStorage.getItem("searchHistory");
        return stored ? JSON.parse(stored) : [];
      } catch (error) {
        return [];
      }
    };

    this.getLastSearchResults = function (query) {
      try {
        var key = "lastSearch_" + query.toLowerCase().replace(/\s+/g, "_");
        var stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : null;
      } catch (error) {
        return null;
      }
    };

    this.getAllStoredMovies = function () {
      try {
        var allMovies = [];
        var editedMoviesCollection = this.getEditedMoviesCollection();
        Object.keys(editedMoviesCollection).forEach(function (imdbID) {
          var movie = editedMoviesCollection[imdbID];
          if (movie && movie.imdbID) {
            movie.source = "edited";
            allMovies.push(movie);
          }
        });
        var searchedMoviesCollection = this.getSearchedMoviesCollection();
        Object.keys(searchedMoviesCollection).forEach(function (imdbID) {
          var movie = searchedMoviesCollection[imdbID];
          if (movie && movie.imdbID) {
            var existsInEdited = allMovies.some(function (existingMovie) {
              return existingMovie.imdbID === movie.imdbID;
            });
            if (!existsInEdited) {
              movie.source = "searched";
              allMovies.push(movie);
            }
          }
        });
        var moviesCollection = this.getMoviesCollection();
        Object.keys(moviesCollection).forEach(function (imdbID) {
          var movie = moviesCollection[imdbID];
          if (movie && movie.imdbID) {
            var existsInOther = allMovies.some(function (existingMovie) {
              return existingMovie.imdbID === movie.imdbID;
            });
            if (!existsInOther) {
              movie.source = "legacy";
              allMovies.push(movie);
            }
          }
        });
        return allMovies;
      } catch (error) {
        return [];
      }
    };

    this.loadStoredMovies = function () {
      var storedMovies = this.getAllStoredMovies();
      if (storedMovies.length > 0) {
        this.movies = storedMovies;
        this.searchQuery = "Stored Movies";
        this.hasMoreMovies = false;
        this.error = null;
      } else {
        this.error = "No stored movies found in local storage";
      }
    };

    this.clearLocalStorage = function () {
      if (
        confirm(
          "Are you sure you want to clear all stored movie data? This action cannot be undone."
        )
      ) {
        try {
          localStorage.removeItem("moviesCollection");
          localStorage.removeItem("searchedMoviesCollection");
          localStorage.removeItem("editedMoviesCollection");
          localStorage.removeItem("searchHistory");
          var keys = Object.keys(localStorage);
          keys.forEach(function (key) {
            if (key.startsWith("lastSearch_")) {
              localStorage.removeItem(key);
            }
          });
          this.movies = [];
          this.searchQuery = "";
          this.error = null;
          this.loadMoviesByGenre("ALL");
        } catch (error) {}
      }
    };

    this.setupInfiniteScroll = function () {
      var self = this;
      var scrollTimeout;
      var scrollHandler = function () {
        if (scrollTimeout) {
          clearTimeout(scrollTimeout);
        }
        scrollTimeout = setTimeout(function () {
          if (self.shouldLoadMore()) {
            self.loadMoreMovies();
          }
        }, 100);
      };
      window.addEventListener("scroll", scrollHandler);
      var setupContentScroll = function () {
        var contentArea = document.querySelector(".content-area");
        if (contentArea) {
          contentArea.addEventListener("scroll", scrollHandler);
        } else {
          setTimeout(setupContentScroll, 1000);
        }
      };
      setTimeout(setupContentScroll, 500);
    };

    this.shouldLoadMore = function () {
      if (!this.hasMoreMovies || this.loadingMore || this.loading) {
        console.log("Should not load more:", {
          hasMoreMovies: this.hasMoreMovies,
          loadingMore: this.loadingMore,
          loading: this.loading,
        });
        return false;
      }

      var windowScrollTop =
        window.pageYOffset || document.documentElement.scrollTop;
      var windowHeight = window.innerHeight;
      var documentHeight = document.documentElement.scrollHeight;
      var isNearBottom = windowScrollTop + windowHeight >= documentHeight - 500;

      console.log("Scroll check:", {
        windowScrollTop: windowScrollTop,
        windowHeight: windowHeight,
        documentHeight: documentHeight,
        isNearBottom: isNearBottom,
        threshold: documentHeight - 500,
      });

      return isNearBottom;
    };

    this.truncateText = function (text, maxWords) {
      if (!text) return "";
      var words = text.split(" ");
      if (words.length <= maxWords) return text;
      return words.slice(0, maxWords).join(" ") + "...";
    };

    this.convertRating = function (imdbRating) {
      if (imdbRating && imdbRating !== "N/A" && imdbRating !== "undefined") {
        var convertedRating = Math.round((parseFloat(imdbRating) / 10) * 5);
        return Math.max(1, Math.min(5, convertedRating));
      }
      return 3;
    };

    // Manual trigger for loading more movies (for the Load More button)
    this.manualLoadMore = function () {
      console.log("Manual load more triggered");
      if (!this.loadingMore && this.hasMoreMovies) {
        this.loadMoreMovies();
      } else {
        console.log("Cannot load more:", {
          loadingMore: this.loadingMore,
          hasMoreMovies: this.hasMoreMovies,
        });
      }
    };
  },
});

function DialogController($scope, $mdDialog, editingMovie, originalMovie) {
  $scope.editingMovie = angular.copy(editingMovie);
  $scope.originalMovie = angular.copy(originalMovie);

  $scope.updateMovie = function (answer) {
    $mdDialog.hide(answer);
  };

  $scope.reset = function () {
    $scope.editingMovie = angular.copy($scope.originalMovie);
    if ($scope.movieCard) {
      $scope.movieCard.$setPristine();
    }
  };

  $scope.closeDialog = function () {
    $mdDialog.hide();
  };

  $scope.updateRating = function (rating) {
    $scope.editingMovie.rating = rating;
    if ($scope.movieCard) {
      $scope.movieCard.$setDirty();
    }
  };

  $scope.saveMovie = function () {
    var movieToSave = {
      imdbID: $scope.editingMovie.imdbId || $scope.editingMovie.imdbID,
      title: $scope.editingMovie.title,
      year: $scope.editingMovie.year,
      poster: $scope.editingMovie.poster,
      type: $scope.editingMovie.type || "movie",
      genre: $scope.editingMovie.genre,
      director: $scope.editingMovie.director,
      actors: $scope.editingMovie.actors,
      plot: $scope.editingMovie.plot,
      rating: $scope.editingMovie.rating,
      lastUpdated: new Date().toISOString(),
      isUpdated: true,
    };

    try {
      var editedMoviesCollection = JSON.parse(
        localStorage.getItem("editedMoviesCollection") || "{}"
      );
      editedMoviesCollection[movieToSave.imdbID] = movieToSave;
      localStorage.setItem(
        "editedMoviesCollection",
        JSON.stringify(editedMoviesCollection)
      );
      try {
        var mainpageController = angular
          .element(document.querySelector(".mainpage-container"))
          .scope().$ctrl;
        if (
          mainpageController &&
          mainpageController.updateSearchResultsWithEditedMovie
        ) {
          mainpageController.updateSearchResultsWithEditedMovie(movieToSave);
        }
      } catch (e) {}
    } catch (error) {}
    $mdDialog.hide($scope.editingMovie);
  };
}

angular.module("movieDB").component("movielist", {
  templateUrl: "components/movielist/movielist.html",
  controller: function (MovieService) {
    var ctrl = this;
    this.searchQuery = "";
    this.movies = [];
    this.loading = false;
    this.error = null;

    this.$onInit = function () {
      ctrl.loadPopularMovies();
    };

    this.loadPopularMovies = function () {
      ctrl.loading = true;
      ctrl.error = null;
      MovieService.getPopularMovies()
        .then(function (response) {
          if (response.data && response.data.Search) {
            ctrl.movies = response.data.Search.map(function (movie) {
              return {
                title: movie.Title,
                year: movie.Year,
                imdbId: movie.imdbID,
                poster:
                  movie.Poster !== "N/A"
                    ? movie.Poster
                    : "https://via.placeholder.com/200x300/cccccc/666666?text=No+Poster",
                type: movie.Type,
              };
            });
          } else {
            ctrl.movies = [];
          }
        })
        .catch(function (error) {
          ctrl.error = "Failed to load movies. Please try again.";
        })
        .finally(function () {
          ctrl.loading = false;
        });
    };

    this.searchMovies = function () {
      if (!ctrl.searchQuery.trim()) {
        ctrl.loadPopularMovies();
        return;
      }
      ctrl.loading = true;
      ctrl.error = null;
      MovieService.searchMovies(ctrl.searchQuery)
        .then(function (response) {
          if (response.data && response.data.Search) {
            ctrl.movies = response.data.Search.map(function (movie) {
              return {
                title: movie.Title,
                year: movie.Year,
                imdbId: movie.imdbID,
                poster:
                  movie.Poster !== "N/A"
                    ? movie.Poster
                    : "https://via.placeholder.com/200x300/cccccc/666666?text=No+Poster",
                type: movie.Type,
              };
            });
          } else {
            ctrl.movies = [];
            ctrl.error = 'No movies found for "' + ctrl.searchQuery + '"';
          }
        })
        .catch(function (error) {
          ctrl.error = "Failed to search movies. Please try again.";
        })
        .finally(function () {
          ctrl.loading = false;
        });
    };

    this.viewMovieDetails = function (movie) {};

    this.clearSearch = function () {
      ctrl.searchQuery = "";
      ctrl.error = null;
      ctrl.loadPopularMovies();
    };
  },
});

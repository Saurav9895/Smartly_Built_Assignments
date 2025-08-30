"use strict";

// Register `phoneDetail` component, along with its associated controller and template
angular.module("phoneDetail").component("phoneDetail", {
  templateUrl: "movie-detail/movie-detail.template.html",
  controller: [
    "$routeParams",
    "Movie",
    function PhoneDetailController($routeParams, Movie) {
      var self = this;
      self.movie = null;
      self.loading = true;
      self.error = null;

      // Load movie details from OMDB API
      Movie.get($routeParams.phoneId)
        .then(function (movie) {
          if (movie) {
            self.movie = movie;
            self.setImage(movie.images[0]);
          } else {
            self.error = "Movie not found";
          }
          self.loading = false;
        })
        .catch(function (error) {
          console.error("Error loading movie:", error);
          self.error = "Error loading movie details";
          self.loading = false;
        });

      self.setImage = function setImage(imageUrl) {
        self.mainImageUrl = imageUrl;
      };
    },
  ],
});

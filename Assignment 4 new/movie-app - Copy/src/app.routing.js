"use strict";

angular
  .module("movieDB")
  .config(function ($stateProvider, $urlRouterProvider, $locationProvider) {
    $locationProvider.html5Mode({
      enabled: true,
      requireBase: false,
    });

    $stateProvider
      .state("home", {
        url: "/",
        template: "<mainpage></mainpage>",
      })
      .state("movies", {
        url: "/movies",
        template: "<movielist></movielist>",
      })
      .state("movie", {
        url: "/movie/:id",
        template: "<moviedetails></moviedetails>",
      })
      .state("search", {
        url: "/search?query",
        template:
          '<div class="search-results"><h2>Search Results for: {{query}}</h2></div>',
      });

    $urlRouterProvider.otherwise("/");
  });

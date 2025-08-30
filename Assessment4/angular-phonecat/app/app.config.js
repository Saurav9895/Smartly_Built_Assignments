"use strict";

angular.module("phonecatApp").config([
  "$routeProvider",
  function config($routeProvider) {
    $routeProvider
      .when("/phones", {
        template: "<movie-list></movie-list>",
      })
      .when("/phones/:phoneId", {
        template: "<movie-detail></movie-detail>",
      })
      .otherwise("/phones");
  },
]);

"use strict";

angular.module("movieDB").controller("AppController", [
  "$scope",
  "$state",
  function ($scope, $state) {
    $scope.currentUser = null;
    $scope.isLoggedIn = false;

    $scope.logout = function () {
      $scope.currentUser = null;
      $scope.isLoggedIn = false;
      $state.go("home");
    };

    $scope.searchMovies = function (query) {
      if (query && query.trim()) {
        $state.go("search", { query: query });
      }
    };
  },
]);

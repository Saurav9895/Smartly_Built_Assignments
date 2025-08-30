"use strict";

angular
  .module("movieList", [])

  .directive("infiniteScroll", [
    "$timeout",
    function ($timeout) {
      return {
        restrict: "A",
        scope: {
          callback: "&infiniteScroll",
          distance: "@infiniteScrollDistance",
        },
        link: function (scope, element, attrs) {
          var distance = parseInt(attrs.infiniteScrollDistance) || 100;
          var loading = false;

          function checkScroll() {
            if (loading) return;

            var elementHeight = element[0].scrollHeight;
            var elementTop = element[0].scrollTop;
            var elementClientHeight = element[0].clientHeight;

            if (elementTop + elementClientHeight >= elementHeight - distance) {
              loading = true;

              // Call the callback function
              scope.callback().finally(function () {
                loading = false;
              });
            }
          }

          // Throttle scroll events for better performance
          var scrollTimeout;
          element.on("scroll", function () {
            if (scrollTimeout) {
              $timeout.cancel(scrollTimeout);
            }

            scrollTimeout = $timeout(function () {
              checkScroll();
            }, 100);
          });

          // Clean up
          scope.$on("$destroy", function () {
            element.off("scroll");
            if (scrollTimeout) {
              $timeout.cancel(scrollTimeout);
            }
          });
        },
      };
    },
  ]);

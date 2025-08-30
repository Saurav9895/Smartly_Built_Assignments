// "use strict";

// angular.module("core.movie").factory("Movie", [
//   "$http",
//   "$q",
//   function ($http, $q) {
//     // OMDB API configuration
//     const API_URL = "http://www.omdbapi.com/";
//     const API_KEY = "245df630";

//     // Sample movie titles to search for
//     const sampleMovies = [
//       "The Matrix",
//       "Inception",
//       "Interstellar",
//       "The Dark Knight",
//       "Pulp Fiction",
//       "Fight Club",
//       "Forrest Gump",
//       "The Shawshank Redemption",
//       "The Godfather",
//       "Schindler's List",
//     ];

//     function searchMovie(title) {
//       return $http
//         .get(API_URL, {
//           params: {
//             apikey: API_KEY,
//             t: title,
//             plot: "short",
//           },
//         })
//         .then(function (response) {
//           if (response.data.Response === "True") {
//             return {
//               id: response.data.imdbID,
//               name: response.data.Title,
//               snippet: response.data.Plot,
//               imageUrl:
//                 response.data.Poster !== "N/A"
//                   ? response.data.Poster
//                   : "https://via.placeholder.com/300x450?text=No+Poster",
//               year: response.data.Year,
//               rating: response.data.imdbRating,
//               genre: response.data.Genre,
//               director: response.data.Director,
//               actors: response.data.Actors,
//             };
//           } else {
//             return null;
//           }
//         });
//     }

//     return {
//       query: function () {
//         const deferred = $q.defer();
//         const movies = [];
//         let completed = 0;

//         sampleMovies.forEach(function (title) {
//           searchMovie(title)
//             .then(function (movie) {
//               if (movie) {
//                 movies.push(movie);
//               }
//               completed++;

//               if (completed === sampleMovies.length) {
//                 // Sort movies by year (newest first)
//                 movies.sort(function (a, b) {
//                   return parseInt(b.year) - parseInt(a.year);
//                 });
//                 deferred.resolve(movies);
//               }
//             })
//             .catch(function (error) {
//               console.error("Error fetching movie:", title, error);
//               completed++;
//               if (completed === sampleMovies.length) {
//                 deferred.resolve(movies);
//               }
//             });
//         });

//         return deferred.promise;
//       },

//       get: function (movieId) {
//         return $http
//           .get(API_URL, {
//             params: {
//               apikey: API_KEY,
//               i: movieId,
//               plot: "full",
//             },
//           })
//           .then(function (response) {
//             if (response.data.Response === "True") {
//               return {
//                 id: response.data.imdbID,
//                 name: response.data.Title || "Unknown Title",
//                 description: response.data.Plot || "No plot available",
//                 imageUrl:
//                   response.data.Poster !== "N/A"
//                     ? response.data.Poster
//                     : "https://via.placeholder.com/300x450?text=No+Poster",
//                 year: response.data.Year || "Unknown",
//                 rating: response.data.imdbRating || "N/A",
//                 genre: response.data.Genre || "Unknown",
//                 director: response.data.Director || "Unknown",
//                 actors: response.data.Actors || "Unknown",
//                 runtime: response.data.Runtime || "Unknown",
//                 language: response.data.Language || "Unknown",
//                 country: response.data.Country || "Unknown",
//                 awards: response.data.Awards || "N/A",
//                 images: [
//                   response.data.Poster !== "N/A"
//                     ? response.data.Poster
//                     : "https://via.placeholder.com/300x450?text=No+Poster",
//                 ],
//               };
//             } else {
//               return null;
//             }
//           });
//       },
//     };
//   },
// ]);

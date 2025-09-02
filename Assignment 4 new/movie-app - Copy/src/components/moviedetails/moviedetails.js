import angular from "angular";

const moviedetailsComponent = {
  templateUrl: "components/moviedetails/moviedetails.html",
  controller: function () {
    this.movie = {
      title: "The Shawshank Redemption",
      year: 1994,
      genre: "Drama",
      rating: 9.3,
      poster:
        "https://via.placeholder.com/400x600/0066cc/ffffff?text=Shawshank",
      description:
        "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
      cast: ["Tim Robbins", "Morgan Freeman", "Bob Gunton", "William Sadler"],
    };

    this.goBack = function () {
      console.log("Going back to movie list");
      // Navigation logic can be implemented here
    };

    this.watchTrailer = function () {
      console.log("Opening trailer for:", this.movie.title);
      // Trailer logic can be implemented here
    };

    this.addToFavorites = function () {
      console.log("Adding to favorites:", this.movie.title);
      // Favorites logic can be implemented here
    };
  },
};

export default moviedetailsComponent;

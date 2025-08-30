"use strict";

// Define the `AppController` controller
angular
  .module("phonecatApp")
  .controller("AppController", function AppController() {
    // This controller handles the main app layout and Material Design setup
    var self = this;

    // Set the page title
    self.pageTitle = "Movie Gallery";

    // Initialize any app-wide functionality here
    self.init = function () {
      // Material Design initialization can go here
      console.log("AngularJS Material initialized");
    };

    // Call init when controller is ready
    self.init();
  });

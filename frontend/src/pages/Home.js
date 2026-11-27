import React from "react";

import {
  Link
} from "react-router-dom";


function Home() {

  return (

    <div className="home">

      <h1>
        Online Paper Management System
      </h1>

      <p>
        Students can view and download papers.
      </p>

      <p>
        Admin can upload, update and delete papers.
      </p>


      <Link
        to="/login"
        className="button"
      >
        Login Now
      </Link>

    </div>
  );
}

export default Home;
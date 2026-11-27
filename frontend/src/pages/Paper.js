import React, {
  useEffect,
  useState
} from "react";

import API from "../services/api";

import PaperCard from "../components/PaperCard";


function Papers() {

  const [papers, setPapers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);


  const getPapers = async () => {

    try {

      const response = await API.get(
        "/papers"
      );

      setPapers(response.data);

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    getPapers();

  }, []);


  if (loading) {

    return <h2>Loading papers...</h2>;

  }


  return (

    <div className="papers-page">

      <h1>
        Available Papers
      </h1>


      {papers.length === 0 && (

        <p>
          No papers available.
        </p>

      )}


      <div className="papers-grid">

        {papers.map((paper) => (

          <PaperCard
            key={paper._id}
            paper={paper}
            refreshPapers={getPapers}
          />

        ))}

      </div>

    </div>
  );
}

export default Papers;
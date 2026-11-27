import React, {
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import API from "../services/api";


function UploadPaper() {

  const navigate = useNavigate();


  const [title, setTitle] =
    useState("");

  const [subject, setSubject] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [file, setFile] =
    useState(null);


  const handleSubmit = async (e) => {

    e.preventDefault();


    if (!file) {

      alert("Please select a file");

      return;

    }


    const formData = new FormData();

    formData.append(
      "title",
      title
    );

    formData.append(
      "subject",
      subject
    );

    formData.append(
      "description",
      description
    );

    formData.append(
      "file",
      file
    );


    try {

      await API.post(
        "/papers",
        formData
      );


      alert(
        "Paper uploaded successfully"
      );


      navigate("/papers");


    } catch (error) {

      alert(
        error.response?.data?.message ||
        "Upload failed"
      );

    }

  };


  return (

    <div className="form-container">

      <h2>
        Upload Paper
      </h2>


      <form onSubmit={handleSubmit}>

        <input
          placeholder="Paper Title"
          required
          onChange={(e) =>
            setTitle(e.target.value)
          }
        />


        <input
          placeholder="Subject"
          required
          onChange={(e) =>
            setSubject(e.target.value)
          }
        />


        <textarea
          placeholder="Description"
          onChange={(e) =>
            setDescription(e.target.value)
          }
        />


        <input
          type="file"
          required
          onChange={(e) =>
            setFile(e.target.files[0])
          }
        />


        <button type="submit">
          Upload Paper
        </button>

      </form>

    </div>
  );
}

export default UploadPaper;
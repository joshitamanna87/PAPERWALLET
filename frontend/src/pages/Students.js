// import React, {
//   useEffect,
//   useState,
// } from "react";

// import API from "../services/api";

// import AdminHeader from "../components/AdminHeader";
// import Footer from "../components/Footer";


// function Students() {

//   const [students, setStudents] =
//     useState([]);

//   const [search, setSearch] =
//     useState("");

//   const [loading, setLoading] =
//     useState(true);

//   const [error, setError] =
//     useState("");


//   useEffect(() => {
//     loadStudents();
//   }, []);


//   const loadStudents = async () => {

//     try {

//       setLoading(true);

//       setError("");

//       const response =
//         await API.get("/admin/students");

//       const data = response.data;

//       if (Array.isArray(data)) {

//         setStudents(data);

//       } else if (
//         Array.isArray(data.students)
//       ) {

//         setStudents(data.students);

//       } else {

//         setStudents([]);

//       }

//     } catch (error) {

//       console.error(
//         "Student loading error:",
//         error
//       );

//       setError(
//         error.response?.data?.message ||
//           "Unable to load students"
//       );

//     } finally {

//       setLoading(false);

//     }

//   };


//   const deleteStudent = async (id) => {

//     const confirmDelete =
//       window.confirm(
//         "Are you sure you want to delete this student?"
//       );

//     if (!confirmDelete) return;


//     try {

//       await API.delete(
//         `/admin/students/${id}`
//       );

//       setStudents(
//         (prev) =>
//           prev.filter(
//             (student) =>
//               student._id !== id
//           )
//       );

//     } catch (error) {

//       alert(
//         error.response?.data?.message ||
//           "Unable to delete student"
//       );

//     }

//   };


//   const filteredStudents =
//     students.filter((student) => {

//       const value =
//         search.toLowerCase();

//       return (

//         (student.name || "")
//           .toLowerCase()
//           .includes(value) ||

//         (student.email || "")
//           .toLowerCase()
//           .includes(value) ||

//         (student.userId || "")
//           .toLowerCase()
//           .includes(value) ||

//         (student.username || "")
//           .toLowerCase()
//           .includes(value)

//       );

//     });


//   const formatDate = (date) => {

//     if (!date) return "-";

//     return new Date(date).toLocaleString(
//       "en-IN",
//       {
//         day: "2-digit",
//         month: "2-digit",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//       }
//     );

//   };


//   return (

//     <div className="admin-page">

//       <AdminHeader />


//       <main className="admin-content">


//         <div className="page-heading">

//           <div>

//             <span className="section-badge">
//               STUDENT MANAGEMENT
//             </span>

//             <h1>
//               Registered Students
//             </h1>

//             <p>
//               Manage all registered student
//               accounts.
//             </p>

//           </div>


//           <button
//             className="refresh-btn"
//             onClick={loadStudents}
//           >
//             ↻ Refresh
//           </button>

//         </div>


//         {error && (

//           <div className="error-box">
//             {error}
//           </div>

//         )}


//         <div className="student-toolbar">

//           <input
//             type="text"
//             placeholder="Search student..."
//             value={search}
//             onChange={(e) =>
//               setSearch(e.target.value)
//             }
//           />

//           <div className="student-count">

//             Showing{" "}
//             <strong>
//               {filteredStudents.length}
//             </strong>{" "}
//             of{" "}
//             <strong>
//               {students.length}
//             </strong>{" "}
//             students

//           </div>

//         </div>


//         <div className="student-table-card">

//           {loading ? (

//             <div className="empty-state">
//               Loading students...
//             </div>

//           ) : filteredStudents.length === 0 ? (

//             <div className="empty-state">

//               <div className="empty-icon">
//                 👨‍🎓
//               </div>

//               <h3>
//                 No Students Found
//               </h3>

//               <p>
//                 No registered students match
//                 your search.
//               </p>

//             </div>

//           ) : (

//             <div className="table-wrapper">

//               <table className="admin-table">

//                 <thead>

//                   <tr>

//                     <th>
//                       Student ID
//                     </th>

//                     <th>
//                       Name
//                     </th>

//                     <th>
//                       Email
//                     </th>

//                     <th>
//                       Mobile
//                     </th>

//                     <th>
//                       Course
//                     </th>

//                     <th>
//                       Semester
//                     </th>

//                     <th>
//                       Status
//                     </th>

//                     <th>
//                       Last Update
//                     </th>

//                     <th>
//                       Action
//                     </th>

//                   </tr>

//                 </thead>


//                 <tbody>

//                   {filteredStudents.map(
//                     (student) => (

//                       <tr
//                         key={
//                           student._id
//                         }
//                       >

//                         <td>
//                           <strong>
//                             {student.userId ||
//                               "-"}
//                           </strong>
//                         </td>


//                         <td>

//                           <div className="student-name">

//                             {student.name ||
//                               "-"}

//                           </div>

//                           <div className="student-email">

//                             {student.username ||
//                               ""}

//                           </div>

//                         </td>


//                         <td>
//                           {student.email ||
//                             "-"}
//                         </td>


//                         <td>

//                           {student.countryCode ||
//                             "+91"}{" "}

//                           {student.mobile ||
//                             "-"}

//                         </td>


//                         <td>
//                           {student.course ||
//                             "-"}
//                         </td>


//                         <td>
//                           {student.semester ||
//                             "-"}
//                         </td>


//                         <td>

//                           <span
//                             className={
//                               student.status ===
//                                 "inactive"
//                                 ? "status-badge inactive"
//                                 : "status-badge active"
//                             }
//                           >

//                             {student.status ===
//                             "inactive"
//                               ? "Inactive"
//                               : "Active"}

//                           </span>

//                         </td>


//                         <td>

//                           {formatDate(
//                             student.updatedAt
//                           )}

//                         </td>


//                         <td>

//                           <button
//                             className="delete-btn"
//                             onClick={() =>
//                               deleteStudent(
//                                 student._id
//                               )
//                             }
//                           >
//                             Delete
//                           </button>

//                         </td>

//                       </tr>

//                     )
//                   )}

//                 </tbody>

//               </table>

//             </div>

//           )}

//         </div>


//       </main>


//       <Footer />

//     </div>

//   );

// }


// export default Students;



import React, {
  useEffect,
  useState,
} from "react";

import API from "../services/api";

import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";


function Students() {

  const [students, setStudents] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  useEffect(() => {
    loadStudents();
  }, []);


  const loadStudents = async () => {

    try {

      setLoading(true);

      setError("");

      const response =
        await API.get("/users/students");

      const data = response.data;

      if (Array.isArray(data)) {

        setStudents(data);

      } else if (
        Array.isArray(data.students)
      ) {

        setStudents(data.students);

      } else {

        setStudents([]);

      }

    } catch (error) {

      console.error(
        "Student loading error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Unable to load students"
      );

    } finally {

      setLoading(false);

    }

  };


  const deleteStudent = async (id) => {

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this student?"
      );

    if (!confirmDelete) return;


    try {

      await API.delete(
        `/users/students/${id}`
      );

      setStudents(
        (prev) =>
          prev.filter(
            (student) =>
              student._id !== id
          )
      );

    } catch (error) {

      alert(
        error.response?.data?.message ||
          "Unable to delete student"
      );

    }

  };


  const filteredStudents =
    students.filter((student) => {

      const value =
        search.toLowerCase();

      return (

        (student.name || "")
          .toLowerCase()
          .includes(value) ||

        (student.email || "")
          .toLowerCase()
          .includes(value) ||

        (student.userId || "")
          .toLowerCase()
          .includes(value) ||

        (student.username || "")
          .toLowerCase()
          .includes(value)

      );

    });


  const formatDate = (date) => {

    if (!date) return "-";

    return new Date(date).toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );

  };


  return (

    <div className="admin-page">

      <AdminHeader />


      <main className="admin-content">


        <div className="page-heading">

          <div>

            <span className="section-badge">
              STUDENT MANAGEMENT
            </span>

            <h1>
              Registered Students
            </h1>

            <p>
              Manage all registered student
              accounts.
            </p>

          </div>


          <button
            className="refresh-btn"
            onClick={loadStudents}
          >
            ↻ Refresh
          </button>

        </div>


        {error && (

          <div className="error-box">
            {error}
          </div>

        )}


        <div className="student-toolbar">

          <input
            type="text"
            placeholder="Search student..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <div className="student-count">

            Showing{" "}
            <strong>
              {filteredStudents.length}
            </strong>{" "}
            of{" "}
            <strong>
              {students.length}
            </strong>{" "}
            students

          </div>

        </div>


        <div className="student-table-card">

          {loading ? (

            <div className="empty-state">
              Loading students...
            </div>

          ) : filteredStudents.length === 0 ? (

            <div className="empty-state">

              <div className="empty-icon">
                👨‍🎓
              </div>

              <h3>
                No Students Found
              </h3>

              <p>
                No registered students match
                your search.
              </p>

            </div>

          ) : (

            <div className="table-wrapper">

              <table className="admin-table">

                <thead>

                  <tr>

                    <th>
                      Student ID
                    </th>

                    <th>
                      Name
                    </th>

                    <th>
                      Email
                    </th>

                    <th>
                      Mobile
                    </th>

                    <th>
                      Course
                    </th>

                    <th>
                      Semester
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Last Update
                    </th>

                    <th>
                      Action
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {filteredStudents.map(
                    (student) => (

                      <tr
                        key={
                          student._id
                        }
                      >

                        <td>
                          <strong>
                            {student.userId ||
                              "-"}
                          </strong>
                        </td>


                        <td>

                          <div className="student-name">

                            {student.name ||
                              "-"}

                          </div>

                          <div className="student-email">

                            {student.username ||
                              ""}

                          </div>

                        </td>


                        <td>
                          {student.email ||
                            "-"}
                        </td>


                        <td>

                          {student.countryCode ||
                            "+91"}{" "}

                          {student.mobile ||
                            "-"}

                        </td>


                        <td>
                          {student.course ||
                            "-"}
                        </td>


                        <td>
                          {student.semester ||
                            "-"}
                        </td>


                        <td>

                          <span
                            className={
                              student.status ===
                                "inactive"
                                ? "status-badge inactive"
                                : "status-badge active"
                            }
                          >

                            {student.status ===
                            "inactive"
                              ? "Inactive"
                              : "Active"}

                          </span>

                        </td>


                        <td>

                          {formatDate(
                            student.updatedAt
                          )}

                        </td>


                        <td>

                          <button
                            className="delete-btn"
                            onClick={() =>
                              deleteStudent(
                                student._id
                              )
                            }
                          >
                            Delete
                          </button>

                        </td>


                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>


      </main>


      <Footer />

    </div>

  );

}


export default Students;
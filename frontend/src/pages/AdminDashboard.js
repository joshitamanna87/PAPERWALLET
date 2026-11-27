import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";



import API from "../services/api";



import AdminHeader from "../components/AdminHeader";

import Footer from "../components/Footer";





function AdminDashboard() {



  const [stats, setStats] = useState({

    students: 0,

    activeStudents: 0,

    papers: 0,

    activities: 0,

  });



  const [activities, setActivities] = useState([]);



  const [loading, setLoading] = useState(true);





  useEffect(() => {

    loadDashboard();

  }, []);





  const loadDashboard = async () => {



    try {



      setLoading(true);



      const [

        studentsResponse,

        papersResponse,

        activitiesResponse,

      ] = await Promise.allSettled([



        API.get("/users/students"),



        API.get("/papers"),



        API.get("/admin/activities"),



      ]);





      let students = [];



      let papers = [];



      let activityList = [];





      /* =========================

         STUDENTS

      ========================== */

      if (

        studentsResponse.status === "fulfilled"

      ) {



        const data =

          studentsResponse.value.data;



        if (Array.isArray(data)) {

          students = data;

        } else if (

          Array.isArray(data.students)

        ) {

          students = data.students;

        }



      }





      /* =========================

         PAPERS

      ========================== */

      if (

        papersResponse.status === "fulfilled"

      ) {



        const data =

          papersResponse.value.data;



        if (Array.isArray(data)) {

          papers = data;

        } else if (

          Array.isArray(data.papers)

        ) {

          papers = data.papers;

        }



      }





      /* =========================

         ACTIVITIES

      ========================== */

      if (

        activitiesResponse.status === "fulfilled"

      ) {



        const data =

          activitiesResponse.value.data;



        if (Array.isArray(data)) {



          activityList = data;



        } else if (

          Array.isArray(data.activities)

        ) {



          activityList =

            data.activities;



        }



      }





      const activeStudents =

        students.filter(

          (student) =>

            student.status === "active" ||

            student.status === "Active" ||

            student.isActive === true

        ).length;





      setStats({



        students: students.length,



        activeStudents,



        papers: papers.length,



        activities: activityList.length,



      });





      setActivities(

        activityList.slice(0, 5)

      );





    } catch (error) {



      console.error(

        "Dashboard loading error:",

        error

      );



    } finally {



      setLoading(false);



    }



  };





  const getStudentName = (activity) => {



    return (

      activity?.user?.name ||

      activity?.student?.name ||

      activity?.studentName ||

      "Student"

    );



  };





  const getDescription = (activity) => {



    return (

      activity?.description ||

      activity?.details ||

      activity?.action ||

      "-"

    );



  };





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





        {/* =========================

            HERO

        ========================== */}



        <section className="admin-hero">



          <div>



            <span className="hero-badge">

              ADMIN CONTROL CENTER

            </span>



            <h1>

              PaperWallet Administration

            </h1>



            <p>

              Manage students, papers and

              monitor student movement.

            </p>



          </div>





          <div className="admin-hero-icon">

            🛡️

          </div>



        </section>





        {/* =========================

            STATS

        ========================== */}



        <section className="stats-grid">



          <div className="stat-card">



            <span>Total Students</span>



            <strong>

              {loading ? "..." : stats.students}

            </strong>



          </div>





          <div className="stat-card">



            <span>Active Students</span>



            <strong>

              {loading

                ? "..."

                : stats.activeStudents}

            </strong>



          </div>





          <div className="stat-card">



            <span>Total Papers</span>



            <strong>

              {loading

                ? "..."

                : stats.papers}

            </strong>



          </div>





          <div className="stat-card">



            <span>Activities</span>



            <strong>

              {loading

                ? "..."

                : stats.activities}

            </strong>



          </div>



        </section>





        {/* =========================

            QUICK ACTIONS

        ========================== */}



        <section className="quick-grid">





          <Link

            to="/manage-papers"

            className="quick-card"

          >



            <div className="quick-icon">

              📚

            </div>



            <h3>

              Manage Papers

            </h3>



            <p>

              Add, edit or delete papers

            </p>



          </Link>





          <Link

            to="/students"

            className="quick-card"

          >



            <div className="quick-icon">

              👨‍🎓

            </div>



            <h3>

              Manage Students

            </h3>



            <p>

              View and manage students

            </p>



          </Link>





          <Link

            to="/activities"

            className="quick-card"

          >



            <div className="quick-icon">

              📊

            </div>



            <h3>

              Student Activity

            </h3>



            <p>

              Monitor student movement

            </p>



          </Link>





        </section>





        {/* =========================

            RECENT ACTIVITY

        ========================== */}



        <section className="recent-section">



          <div className="section-title-row">



            <div>



              <h2>

                Recent Student Movement

              </h2>



              <p>

                Latest activity recorded by

                PaperWallet.

              </p>



            </div>





            <Link

              to="/activities"

              className="view-all-btn"

            >

              View All

            </Link>



          </div>





          <div className="activity-card">



            {activities.length === 0 ? (



              <div className="empty-state">



                <div className="empty-icon">

                  📊

                </div>



                <h3>

                  No recent activity

                </h3>



                <p>

                  Student activity will appear

                  here.

                </p>



              </div>



            ) : (



              <div className="table-wrapper">



                <table className="admin-table">



                  <thead>



                    <tr>



                      <th>

                        Student

                      </th>



                      <th>

                        Action

                      </th>



                      <th>

                        Description

                      </th>



                      <th>

                        Date

                      </th>



                    </tr>



                  </thead>





                  <tbody>



                    {activities.map(

                      (activity, index) => (



                        <tr

                          key={

                            activity._id ||

                            index

                          }

                        >



                          <td>

                            {getStudentName(

                              activity

                            )}

                          </td>



                          <td>



                            <span className="activity-badge">



                              {activity.action ||

                                "Activity"}



                            </span>



                          </td>



                          <td>

                            {getDescription(

                              activity

                            )}

                          </td>



                          <td>

                            {formatDate(

                              activity.createdAt ||

                                activity.timestamp

                            )}



                          </td>



                        </tr>



                      )

                    )}



                  </tbody>



                </table>



              </div>



            )}



          </div>



        </section>





      </main>





      <Footer />



    </div>



  );





}





export default AdminDashboard;
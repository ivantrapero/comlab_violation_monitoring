import "../styles/Students.css";
import { useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import { Plus, Pencil, Eye, Trash2 } from "lucide-react";

const STUDENTS = [
  { id: "2021-00145", name: "Juan Dela Cruz", course: "BSIT", year: "3rd Year", status: "Active" },
  { id: "2021-00298", name: "Maria Santos", course: "BSCS", year: "2nd Year", status: "Active" },
  { id: "2020-00871", name: "John Reyes", course: "BSIT", year: "4th Year", status: "Suspended" },
  { id: "2022-00456", name: "Angela Ramos", course: "BSIS", year: "1st Year", status: "Active" },
  { id: "2021-00612", name: "Mark Villanueva", course: "BSCS", year: "3rd Year", status: "Active" },
  { id: "2020-00334", name: "Kim Bautista", course: "BSIT", year: "4th Year", status: "Inactive" },
];

const FILTERS = ["All", "Active", "Suspended", "Inactive"];

function Students() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const filtered = STUDENTS.filter((s) => {
    const matchesQuery = `${s.name} ${s.id} ${s.course}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "All" || s.status === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="dashboard">

      <Sidebar />

      <main className="main">

        <Header
          searchPlaceholder="Search students by name, ID, or course..."
          searchValue={query}
          onSearchChange={setQuery}
        />

        <section className="welcome">

          <h1>Students</h1>

          <p>Manage registered students in the Computer Laboratory system.</p>

        </section>

        <section className="students-toolbar">

          <div className="students-filters">

            {FILTERS.map((f) => (

              <button
                key={f}
                className={`chip ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>

            ))}

          </div>

          <button className="register-btn">
            <Plus size={18} />
            Register Student
          </button>

        </section>

        <section className="table-card students-table-card">

          <table>

            <thead>

              <tr>

                <th>Student ID</th>
                <th>Name</th>
                <th>Course</th>
                <th>Year Level</th>
                <th>Status</th>
                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {filtered.map((s) => (

                <tr key={s.id}>

                  <td>{s.id}</td>
                  <td>{s.name}</td>
                  <td>{s.course}</td>
                  <td>{s.year}</td>
                  <td>
                    <span className={`status-pill ${s.status.toLowerCase()}`}>
                      {s.status}
                    </span>
                  </td>
                  <td>

                    <div className="row-actions">

                      <button title="View"><Eye size={16} /></button>
                      <button title="Edit"><Pencil size={16} /></button>
                      <button title="Delete" className="danger"><Trash2 size={16} /></button>

                    </div>

                  </td>

                </tr>

              ))}

              {filtered.length === 0 && (

                <tr>
                  <td colSpan="6" className="empty-row">No students found.</td>
                </tr>

              )}

            </tbody>

          </table>

        </section>

      </main>

    </div>
  );
}

export default Students;
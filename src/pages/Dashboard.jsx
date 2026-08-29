import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
  GraduationCap,
  ClipboardList,
  TriangleAlert,
  Laptop,
  ArrowUpRight,
} from "lucide-react";

const QUICK_ACTIONS = [
  { label: "Record Violation", to: "/violations" },
  { label: "Generate Report", to: "/reports" },
  { label: "Manage Rules", to: "/rules" },
];

function Dashboard() {
  const navigate = useNavigate();
  const [violations, setViolations] = useState([]);

  // Load live data from localStorage on component mount
  useEffect(() => {
    const savedData = localStorage.getItem("lab_violations");
    if (savedData) {
      setViolations(JSON.parse(savedData));
    }
  }, []);

  // 1. Calculate Real-time Metrics from stored violations
  const todayString = new Date().toISOString().split("T")[0];
  const violationsToday = violations.filter(v => v.date === todayString).length;

  // Extract total unique students who have violations
  const uniqueStudentsWithViolations = new Set(
    violations.map(v => v.student?.trim().toLowerCase()).filter(Boolean)
  ).size;

  // Track duplicate names to calculate repeat offenders
  const studentCounts = {};
  violations.forEach(v => {
    if (v.student) {
      const name = v.student.trim().toLowerCase();
      studentCounts[name] = (studentCounts[name] || 0) + 1;
    }
  });
  const repeatOffendersCount = Object.values(studentCounts).filter(count => count > 1).length;

  // Get the 5 most recent items for the preview matrix
  const recentViolations = violations.slice(0, 5);

  const STATS = [
    { 
      label: "Total Students Flagged", 
      value: uniqueStudentsWithViolations.toString(), 
      note: uniqueStudentsWithViolations > 0 ? "With recorded logs" : "Clean slate", 
      icon: GraduationCap 
    },
    { 
      label: "Violations Today", 
      value: violationsToday.toString(), 
      note: violationsToday > 0 ? `${violationsToday} flagged today` : "No violations yet", 
      icon: TriangleAlert 
    },
    { 
      label: "Repeat Offenders", 
      value: repeatOffendersCount.toString(), 
      note: repeatOffendersCount > 0 ? `${repeatOffendersCount} profiles flag check` : "None on record", 
      icon: ClipboardList 
    },
    { label: "Laboratories", value: "2", note: "Currently Active", icon: Laptop },
  ];

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="main">
        <Header />

        <section className="welcome">
          <h1>Welcome Back</h1>
          <p>
            Here's an overview of your Computer Laboratory Rules &
            Violation Management System.
          </p>
        </section>

        <section className="stats">
          {STATS.map(({ label, value, note, icon: Icon }) => (
            <div className="stat-card" key={label}>
              <div>
                <p>{label}</p>
                <h2>{value}</h2>
                <span>{note}</span>
              </div>
              <Icon size={45} />
            </div>
          ))}
        </section>

        <section className="dashboard-grid">
          <div className="table-card">
            <div className="card-header">
              <h2>Recent Violations</h2>
              <button onClick={() => navigate("/violations")}>View All</button>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Violation</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentViolations.map((row) => (
                  <tr key={row.id}>
                    <td>{row.student}</td>
                    <td>{row.violation}</td>
                    <td>
                      <span className={`status-badge ${row.status.toLowerCase()}`}>
                        {row.status}
                      </span>
                    </td>
                    <td>{row.date}</td>
                  </tr>
                ))}

                {recentViolations.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", color: "#777", padding: "24px 0" }}>
                      No violations recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="quick-actions">
            <h2>Quick Actions</h2>
            {QUICK_ACTIONS.map((action) => (
              <button key={action.label} onClick={() => navigate(action.to)}>
                {action.label}
                <ArrowUpRight size={18} />
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
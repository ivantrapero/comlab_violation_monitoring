import "../styles/Reports.css";

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

const RECENT_REPORTS = [
  { name: "Weekly Violations Summary", date: "Jul 1 – Jul 6, 2026" },
  { name: "Monthly Disciplinary Report", date: "June 2026" },
  { name: "Lab Utilization Report", date: "June 2026" },
  { name: "Repeat Offenders Watchlist", date: "Jul 6, 2026" },
];

function Reports() {
  const [violations, setViolations] = useState(() => {
    const savedData = localStorage.getItem("lab_violations");
    return savedData ? JSON.parse(savedData) : [];
  });

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "lab_violations") {
        setViolations(event.newValue ? JSON.parse(event.newValue) : []);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const totalViolations = violations.length;
  const resolvedCases = violations.filter((v) => v.status === "Resolved").length;

  const repeatOffenderMap = violations.reduce((acc, violation) => {
    const key = violation.student?.trim().toLowerCase();
    if (!key) return acc;
    if (!acc[key]) {
      acc[key] = {
        student: violation.student,
        count: 0,
        violations: [],
      };
    }
    acc[key].count += 1;
    acc[key].violations.push(violation);
    return acc;
  }, {});

  const repeatOffenderList = Object.values(repeatOffenderMap).filter((item) => item.count > 1);
  const repeatOffenders = repeatOffenderList.length;

  const [activeReportView, setActiveReportView] = useState(null);

  const getActiveReportRows = () => {
    if (!activeReportView) return [];

    if (activeReportView === "Total Violations") {
      return violations;
    }

    if (activeReportView === "Resolved Cases") {
      return violations.filter((v) => v.status === "Resolved");
    }

    if (activeReportView === "Pending Cases") {
      return violations.filter((v) => v.status !== "Resolved");
    }

    if (activeReportView === "Repeat Offenders") {
      return repeatOffenderList;
    }

    return [];
  };

  const activeViewRows = getActiveReportRows();

  const labBreakdown = Object.entries(
    violations.reduce((acc, violation) => {
      const lab = violation.lab || "Computer Laboratory";
      acc[lab] = (acc[lab] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([lab, count]) => ({
      lab,
      violations: count,
      percent: totalViolations ? Math.round((count / totalViolations) * 100) : 0,
    }))
    .sort((a, b) => b.violations - a.violations);

  const REPORT_STATS = [
    {
      label: "Total Violations",
      value: totalViolations.toString(),
      trend: totalViolations > 0 ? "up" : "down",
      note: totalViolations > 0 ? `${totalViolations} total` : "No violations yet",
    },
    {
      label: "Resolved Cases",
      value: resolvedCases.toString(),
      trend: resolvedCases > 0 ? "up" : "down",
      note: resolvedCases > 0 ? `${resolvedCases} resolved` : "No cases yet",
    },
    {
      label: "Repeat Offenders",
      value: repeatOffenders.toString(),
      trend: repeatOffenders > 0 ? "down" : "up",
      note: repeatOffenders > 0 ? `${repeatOffenders} repeat` : "None on record",
    },
    {
      label: "Pending Cases",
      value: (totalViolations - resolvedCases).toString(),
      trend: totalViolations - resolvedCases > 0 ? "up" : "down",
      note:
        totalViolations - resolvedCases > 0
          ? `${totalViolations - resolvedCases} unresolved`
          : "All cases closed",
    },
  ];

  const buildCsvContent = (rows) =>
    rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");

  const downloadCsv = (filename, rows) => {
    const csvContent = buildCsvContent(rows);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleGenerateReport = () => {
    const rows = [
      ["Metric", "Value", "Note"],
      ["Total Violations", totalViolations, `${totalViolations} total`],
      ["Resolved Cases", resolvedCases, `${resolvedCases} resolved`],
      ["Repeat Offenders", repeatOffenders, `${repeatOffenders} repeat offenders`],
      ["Pending Cases", totalViolations - resolvedCases, `${totalViolations - resolvedCases} unresolved`],
      [],
      ["Laboratory", "Violations", "Percent"],
      ...labBreakdown.map((row) => [row.lab, row.violations, `${row.percent}%`]),
      [],
      ["Student Name", "Violation", "Date"],
      ...violations.map((v) => [v.student, v.violation, v.date]),
    ];

    downloadCsv(`reports-${Date.now()}.csv`, rows);
  };

  return (
    <div className="dashboard">

      <Sidebar />

      <main className="main">

        <Header searchPlaceholder="Search reports..." />

        <section className="welcome reports-welcome">

          <div>

            <h1>Reports</h1>

            <p>Generate and review analytics on lab violations and usage.</p>

          </div>

          <div className="reports-actions">

            <button className="range-btn">
              <Calendar size={16} />
              This Month
            </button>

            <button className="generate-btn" onClick={handleGenerateReport}>
              <Download size={16} />
              Generate Report
            </button>

          </div>

        </section>

        <section className="stats">

          {REPORT_STATS.map((stat) => (

            <div className="stat-card" key={stat.label}>

              <div>

                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
                <span className={stat.trend}>
                  {stat.trend === "up" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                  {" "}{stat.note}
                </span>

              </div>

              <button className="stat-view-btn" type="button" onClick={() => setActiveReportView(stat.label)}>
                View
              </button>

            </div>

          ))}

        </section>

        <section className="report-view">
          <div className="report-view-header">
            <div>
              <h2>{activeReportView ? `Viewing ${activeReportView}` : "View students by status"}</h2>
              <p>
                {activeReportView
                  ? `${activeViewRows.length} item${activeViewRows.length === 1 ? "" : "s"} shown`
                  : "Click a button above to list student records for that metric."}
              </p>
            </div>
            {activeReportView && (
              <button type="button" className="secondary-btn" onClick={() => setActiveReportView(null)}>
                Close View
              </button>
            )}
          </div>

          {activeReportView ? (
            activeReportView === "Repeat Offenders" ? (
              <div className="table-card">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Violations</th>
                      <th>Recent Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeViewRows.length > 0 ? (
                      activeViewRows.map((offender) => (
                        <tr key={offender.student}>
                          <td>{offender.student}</td>
                          <td>{offender.count}</td>
                          <td>{offender.violations[0]?.status || "n/a"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="empty-row">
                          No repeat offenders found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="table-card">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeViewRows.length > 0 ? (
                      activeViewRows.map((row, index) => (
                        <tr key={`${row.id || index}-${row.student}`}>
                          <td>{row.student}</td>
                          <td>{row.course}</td>
                          <td>{row.status}</td>
                          <td>{row.date}</td>
                          <td>{row.time}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="empty-row">
                          No records available for this view.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            <div className="empty-row">Select a metric above to view related student records.</div>
          )}
        </section>

        <section className="dashboard-grid">

          <div className="table-card">

            <div className="card-header">

              <h2>Violations by Laboratory</h2>

            </div>

            <div className="bar-list">

              {labBreakdown.length > 0 ? (
                labBreakdown.map((row) => (
                  <div className="bar-row" key={row.lab}>

                    <span className="bar-label">{row.lab}</span>

                    <div className="bar-track">

                      <div className="bar-fill" style={{ width: `${row.percent}%` }} />

                    </div>

                    <span className="bar-value">{row.violations}</span>

                  </div>
                ))
              ) : (
                <div className="empty-row">No violations recorded yet for any laboratory.</div>
              )}

            </div>

          </div>

          <div className="quick-actions">

            <h2>Recent Reports</h2>

            {RECENT_REPORTS.map((r) => (

              <button key={r.name} className="report-item">

                <div>

                  <strong>{r.name}</strong>
                  <span>{r.date}</span>

                </div>

                <Download size={16} />

              </button>

            ))}

          </div>

        </section>

      </main>

    </div>
  );
}

export default Reports;
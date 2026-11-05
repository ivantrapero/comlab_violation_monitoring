import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useViolations } from "../hooks/useViolations";
import { dispatchAppNotification } from "../context/NotificationContext";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import { Plus, Eye, CheckCircle2, X } from "lucide-react";

const FILTERS = ["All", "Pending", "Warning", "Resolved"];

const VIOLATION_OPTIONS = [
  "No ID",
  "Unauthorized Entry",
  "Loitering",
  "Improper Dress Code",
  "Chewing Gum",
  "Under the Influence of Liquor",
  "Unauthorized Flash Drive",
  "Unauthorized Netbook",
  "Unauthorized Music Gadgets",
  "Charging Gadgets",
  "Accessing Unauthorized Websites",
  "Unauthorized Computer Transfer",
  "Unauthorized Sit-in",
  "Deleting System Files",
  "Modifying System Files",
  "Changing Computer Settings",
  "Installing Unauthorized Software",
  "Playing Computer Games",
  "Using Another Student's Account",
  "Vandalism",
  "Property Damage",
  "Others",
];

function Violations() {
  const { violations, loading, error, addViolation, resolveViolation } = useViolations();
  const [searchParams] = useSearchParams();
  const [actionError, setActionError] = useState("");

  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [showAll, setShowAll] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailViolation, setDetailViolation] = useState(null);
  
  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    studentId: "",
    student: "",
    course: "",
    lab: "Computer Laboratory",
    violationType: "",
    violationOther: "",
    date: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }),
    time: new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: false }),
  });

  // Functional Search & Filtering Engine
  const filtered = violations.filter((v) => {
    const matchesFilter = filter === "All" || v.status === filter;
    
    const searchStr = `${v.id || ''} ${v.studentId || ''} ${v.student || ''} ${v.course || ''} ${v.lab || ''} ${v.violation || ''} ${v.time || ''}`.toLowerCase();
    const matchesQuery = searchStr.includes(query.toLowerCase());
    
    return matchesFilter && matchesQuery;
  });

  const groupedViolations = [];
  const groupedIndex = new Map();

  filtered.forEach((violation) => {
    const key = violation.studentId || violation.student || violation.id;
    if (!groupedIndex.has(key)) {
      const group = {
        studentId: violation.studentId,
        student: violation.student,
        course: violation.course,
        status: violation.status,
        date: violation.date,
        latestCase: violation.id,
        violations: [violation],
      };
      groupedViolations.push(group);
      groupedIndex.set(key, group);
    } else {
      const group = groupedIndex.get(key);
      group.violations.push(violation);
      // always keep latest case info from the first matched violation in filtered order
    }
  });

  const visibleViolations = showAll ? groupedViolations : groupedViolations.slice(0, 10);

  const getCurrentDateTime = () => {
    const now = new Date();
    return {
      date: now.toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }),
      time: now.toLocaleTimeString("en-GB", {
        timeZone: "Asia/Manila",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    };
  };

  const openDetail = (violation) => {
    setDetailViolation(violation);
    setIsDetailOpen(true);
  };

  const closeDetail = () => {
    setIsDetailOpen(false);
    setDetailViolation(null);
  };

  const openRecordModal = () => {
    const { date, time } = getCurrentDateTime();
    setFormData((prev) => ({ ...prev, date, time }));
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRecordViolation = async (e) => {
    e.preventDefault();
    const selectedViolation = formData.violationType === "Others"
      ? formData.violationOther.trim()
      : formData.violationType;

    const studentIdValid = /^[0-9]{1,8}$/.test(formData.studentId);
    const studentNameValid = /^[A-Za-z ]+$/.test(formData.student.trim());
    const courseValid = /^[A-Za-z0-9\s/-]+$/.test(formData.course.trim());

    if (!formData.studentId || !studentIdValid || !formData.student || !studentNameValid || !formData.course || !courseValid || !formData.violationType || !selectedViolation || !formData.date) {
      return;
    }

    const lastIdNum = violations.reduce((highest, violation) => {
      const number = Number.parseInt(violation.id?.replace("V-", ""), 10);
      return Number.isNaN(number) ? highest : Math.max(highest, number);
    }, 1000);

    const normalizedStudentId = formData.studentId.trim();
    const normalizedViolation = selectedViolation.trim().toLowerCase();
    const priorViolations = violations.filter(
      (violation) => String(violation.studentId || "").trim() === normalizedStudentId
    );
    const duplicateViolation = priorViolations.find(
      (violation) => String(violation.violation || "").trim().toLowerCase() === normalizedViolation
    );
    const newStatus = priorViolations.length >= 1 ? "Warning" : "Pending";
    const timeValue = formData.time || new Date().toISOString().slice(11, 16);

    const newViolation = {
      id: `V-${lastIdNum + 1}`,
      studentId: normalizedStudentId,
      student: formData.student,
      course: formData.course,
      lab: formData.lab,
      violation: selectedViolation,
      date: formData.date,
      time: timeValue,
      status: newStatus,
    };

    try {
      await addViolation(newViolation);
    } catch (saveError) {
      setActionError(`Could not save violation: ${saveError.message}`);
      return;
    }
    setActionError("");
    dispatchAppNotification(duplicateViolation
      ? {
          category: "repeatViolation",
          title: "Repeat violation detected",
          message: `${formData.student} has a previous "${selectedViolation}" violation. Case ${newViolation.id} was recorded as a warning.`,
        }
      : {
          category: "violation",
          title: "New violation recorded",
          message: `Case ${newViolation.id} for ${formData.student} has been saved.`,
        });

    setFormData({
      studentId: "",
      student: "",
      course: "",
      lab: "Computer Laboratory",
      violationType: "",
      violationOther: "",
      date: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }),
      time: new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: false }),
    });
    setIsModalOpen(false);
  };

  const handleResolve = async (id) => {
    try {
      await resolveViolation(id);
      setActionError("");
      dispatchAppNotification({
        category: "caseResolved",
        title: "Violation resolved",
        message: `Case ${id} was marked as resolved.`,
      });
    } catch (saveError) {
      setActionError(`Could not resolve violation: ${saveError.message}`);
    }
  };

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="main">
        <Header
          showSearch
          searchPlaceholder="Search violations..."
          searchLabel="Search violations"
          searchValue={query}
          onSearchChange={setQuery}
        />

        <section className="welcome">
          <h1>Violations</h1>
          <p>Track and manage recorded laboratory rule violations.</p>
          {(error || actionError) && (
            <p role="alert">{error || actionError}</p>
          )}
        </section>

        <section className="violations-toolbar">
          <div className="violations-filters">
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

          <button
            className="record-btn"
            onClick={openRecordModal}
            disabled={loading || Boolean(error)}
          >
            <Plus size={18} />
            Record Violation
          </button>
        </section>

        <section className="table-card">
          <table>
            <thead>
              <tr>
                <th>Case No.</th>
                <th>Student</th>
                <th>Course</th>
                <th>Status</th>
                <th>Date</th>
                <th>Time</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="empty-row">Loading violations...</td>
                </tr>
              ) : visibleViolations.map((group) => (
                <tr key={group.studentId || group.latestCase}>
                  <td className="case-no">{group.latestCase}</td>
                  <td className="student-name">{group.student}</td>
                  <td>{group.course}</td>
                  <td>
                    <span className={`status-badge ${group.status.toLowerCase()}`}>{group.status}</span>
                  </td>
                  <td>{group.date}</td>
                  <td>{group.time || group.violations[0]?.time || "--"}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="action-icon-btn"
                        title="View Details"
                        onClick={() => openDetail(group)}
                      >
                        <Eye size={16} />
                      </button>
                      {group.status !== "Resolved" && (
                        <button 
                          type="button"
                          title="Mark Resolved" 
                          className="action-icon-btn success"
                          onClick={() => handleResolve(group.latestCase)}
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-row">
                    {violations.length === 0 
                      ? "No violations recorded yet. Click 'Record Violation' to add one." 
                      : "No violations matched your search criteria."}
                  </td>
                </tr>
              )}
              {filtered.length > 10 && !showAll && (
                <tr className="table-note-row">
                  <td colSpan="7" className="table-note">
                    Showing top 10 results of {filtered.length}.{' '}
                    <button type="button" className="show-all-btn" onClick={() => setShowAll(true)}>
                      Show all violations
                    </button>
                  </td>
                </tr>
              )}
              {showAll && filtered.length > 10 && (
                <tr className="table-note-row">
                  <td colSpan="7" className="table-note">
                    Showing all {filtered.length} violations.{' '}
                    <button type="button" className="show-all-btn" onClick={() => setShowAll(false)}>
                      Collapse list
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </main>

      {/* Record Violation Modal Popup */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content record-violation-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Record New Violation</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form className="record-violation-form" onSubmit={handleRecordViolation}>
              {actionError && <p role="alert">{actionError}</p>}
              <div className="form-group">
                <label>Student ID</label>
                <input
                  type="text"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleInputChange}
                  placeholder="e.g. 20230012"
                  inputMode="numeric"
                  pattern="[0-9]{1,8}"
                  maxLength={8}
                  title="Enter up to 8 digits only"
                  required
                />
              </div>

              <div className="form-group">
                <label>Student Name</label>
                <input
                  type="text"
                  name="student"
                  value={formData.student}
                  onChange={handleInputChange}
                  placeholder="e.g. Jane Smith"
                  pattern="[A-Za-z ]+"
                  title="Enter letters and spaces only"
                  required
                />
              </div>

              <div className="form-group">
                <label>Course / Section</label>
                <input
                  type="text"
                  name="course"
                  value={formData.course}
                  onChange={handleInputChange}
                  placeholder="e.g. BSCS - 2B"
                  pattern="[A-Za-z0-9\s\-\/]+"
                  title="Enter a valid course, letters, numbers, spaces, dash, or slash only"
                  required
                />
              </div>

              <div className="form-group">
                <label>Laboratory</label>
                <select
                  name="lab"
                  value={formData.lab}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Computer Laboratory">Computer Laboratory</option>
                  <option value="Animation Laboratory">Animation Laboratory</option>
                </select>
              </div>

              <div className="form-group record-violation-type">
                <label>Violation</label>
                <select
                  name="violationType"
                  value={formData.violationType}
                  onChange={handleInputChange}
                  required
                >
                  <option value="" disabled hidden>Select a violation</option>
                  {VIOLATION_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {formData.violationType === "Others" && (
                  <input
                    type="text"
                    name="violationOther"
                    value={formData.violationOther}
                    onChange={handleInputChange}
                    placeholder="Describe the violation"
                    required
                  />
                )}
              </div>

              <div className="form-group">
                <label>Date Occurred</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Time Occurred</label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-actions">
                <button type="button" className="cancel-btn" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={loading}>
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDetailOpen && detailViolation && (
        <div className="modal-overlay" onClick={closeDetail}>
          <div className="modal-content details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Violation History</h2>
              <button className="close-btn" onClick={closeDetail}>
                <X size={20} />
              </button>
            </div>

            <div className="detail-grid">
              <div>
                <span>Student ID</span>
                <strong>{detailViolation.studentId}</strong>
              </div>
              <div>
                <span>Student</span>
                <strong>{detailViolation.student}</strong>
              </div>
              <div>
                <span>Latest Case</span>
                <strong>{detailViolation.latestCase}</strong>
              </div>
              <div>
                <span>Current Status</span>
                <strong>{detailViolation.status}</strong>
              </div>
              <div className="detail-wide">
                <span>Total Violations</span>
                <strong>{detailViolation.violations.length}</strong>
              </div>
            </div>

            <div className="details-history">
              {detailViolation.violations.map((entry) => (
                <div className="details-history-item" key={entry.id}>
                  <div className="details-history-header">
                    <span>{entry.id}</span>
                    <span>{entry.date}</span>
                  </div>
                  <div className="details-history-row">
                    <strong>Violation:</strong>
                    <span>{entry.violation}</span>
                  </div>
                  <div className="details-history-row">
                    <strong>Course:</strong>
                    <span>{entry.course}</span>
                  </div>
                  <div className="details-history-row">
                    <strong>Lab:</strong>
                    <span>{entry.lab}</span>
                  </div>
                  <div className="details-history-row">
                    <strong>Status:</strong>
                    <span className={`status-badge ${entry.status.toLowerCase()}`}>{entry.status}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button type="button" className="cancel-btn" onClick={closeDetail}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Violations;
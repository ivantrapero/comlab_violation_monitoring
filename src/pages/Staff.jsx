import "../styles/Staff.css";
import { useState, useEffect } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import { Plus, X, Trash2, Clock, Edit3 } from "lucide-react";

function Staff() {
  const [staffList, setStaffList] = useState(() => {
    const savedStaff = localStorage.getItem("lab_staff");
    return savedStaff ? JSON.parse(savedStaff) : [];
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);
  
  // Form state tracking Name, Age, Role Category, and Shift
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    roleCategory: "Working Student",
    shift: "Morning",
  });

  useEffect(() => {
    localStorage.setItem("lab_staff", JSON.stringify(staffList));
  }, [staffList]);

  const roleOptions = ["Supervisor", "Working Student"];
  const shiftOptions = ["Morning", "Afternoon", "Evening", "Full-day"];

  const handleOptionSelect = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const getInitials = (fullName) => {
    if (!fullName) return "ST";
    const cleaned = fullName.replace(/^(engr\.|ms\.|mr\.|dr\.|prof\.)\s+/i, "");
    return cleaned
      .split(" ")
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const filteredStaff = staffList.filter((member) => {
    const searchTarget = `${member.name || ""} ${member.roleCategory || ""} ${member.shift || ""}`.toLowerCase();
    return searchTarget.includes(searchQuery.toLowerCase());
  });

  const headSupervisors = filteredStaff.filter((member) => member.roleCategory === "Supervisor");
  const workingStaff = filteredStaff.filter((member) => member.roleCategory === "Working Student");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Inline Shift Update Engine
  const handleUpdateShift = (id, newShift) => {
    setStaffList((prevList) =>
      prevList.map((member) =>
        member.id === id ? { ...member, shift: newShift } : member
      )
    );
  };

  const cancelDelete = () => setConfirmDeleteId(null);

  const openAddStaffModal = () => {
    setEditingStaff(null);
    setFormData({
      name: "",
      age: "",
      roleCategory: "Working Student",
      shift: "Morning",
    });
    setIsModalOpen(true);
  };

  const handleEditStaff = (staff) => {
    setFormData({
      name: staff.name || "",
      age: staff.age || "",
      roleCategory: staff.roleCategory || "Working Student",
      shift: staff.shift || "Morning",
    });
    setEditingStaff(staff);
    setIsModalOpen(true);
  };

  const handleDeleteStaff = (targetMember) => {
    setStaffList((prevList) =>
      prevList.filter((member) => {
        if (targetMember.id && member.id) {
          return member.id !== targetMember.id;
        }
        return member.name !== targetMember.name;
      })
    );
    setConfirmDeleteId(null);
  };

  const handleAddStaffSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingStaff) {
      setStaffList((prevList) =>
        prevList.map((member) =>
          member.id === editingStaff.id
            ? { ...member, ...formData }
            : member
        )
      );
      window.dispatchEvent(new CustomEvent("app-notification", {
        detail: {
          title: "Staff member updated",
          message: `${formData.name}'s profile has been updated successfully.`,
        },
      }));
    } else {
      const newStaffMember = {
        ...formData,
        id: `STF-${Date.now()}`,
      };

      setStaffList([newStaffMember, ...staffList]);
      window.dispatchEvent(new CustomEvent("app-notification", {
        detail: {
          title: "New staff member added",
          message: `${formData.name} was added to working staff successfully.`,
        },
      }));
    }

    setFormData({
      name: "",
      age: "",
      roleCategory: "Working Student",
      shift: "Morning",
    });
    setEditingStaff(null);
    setIsModalOpen(false);
  };

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="main">
        <Header 
          searchPlaceholder="Search staff by name, category, or shift..." 
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <section className="welcome staff-welcome">
          <div>
            <h1>Working Staff</h1>
            <p>Manage supervisors and working students in your laboratory teams.</p>
          </div>

          <button className="add-staff-btn" onClick={openAddStaffModal}>
            <Plus size={18} />
            Add Staff
          </button>
        </section>

        <section className="staff-group head-supervisor-group">
          <div className="staff-section-header">
            <h2>Head Supervisor</h2>
          </div>
          <div className="staff-grid">
            {headSupervisors.map((s, index) => {
              const uniqueId = s.id || `legacy-${s.name}-${index}`;
              const isConfirming = confirmDeleteId === uniqueId;
              
              return (
                <div className="staff-card head-supervisor" key={uniqueId} style={{ position: "relative", paddingBottom: "20px" }}>
                  <div className="staff-card-actions">
                    <button
                      className="icon-only-btn edit-staff-btn"
                      onClick={() => handleEditStaff(s)}
                      title="Edit Staff Member"
                      type="button"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button 
                      className="icon-only-btn delete-staff-btn"
                      onClick={() => setConfirmDeleteId(uniqueId)}
                      title="Remove Staff Member"
                      type="button"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="staff-avatar">
                    {getInitials(s.name)}
                  </div>

                  <h3>{s.name}</h3>
                  <span className="staff-role" style={{ display: "block", marginBottom: "4px" }}>
                    {s.roleCategory} {s.age ? `• Age ${s.age}` : ""}
                  </span>
                  
                  <div className="staff-meta" style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <Clock size={14} style={{ color: "#64748b" }} />
                    <span className="staff-shift">{s.shift || "Morning Shift"}</span>
                  </div>

                  {isConfirming && (
                    <div className="delete-confirmation-row">
                      <p>Confirm deletion?</p>
                      <div>
                        <button className="confirm-btn" onClick={() => handleDeleteStaff(s)}>
                          Confirm
                        </button>
                        <button className="cancel-btn" onClick={cancelDelete}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {headSupervisors.length === 0 && (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "#777", padding: "16px 0" }}>
                No head supervisor registered.
              </div>
            )}
          </div>
        </section>

        <section className="staff-group">
          <div className="staff-section-header">
            <h2>Working Staff / Students</h2>
          </div>
          <div className="staff-grid">
            {workingStaff.map((s, index) => {
            const uniqueId = s.id || `legacy-${s.name}-${index}`;
            const isConfirming = confirmDeleteId === uniqueId;

            return (
              <div className="staff-card" key={uniqueId} style={{ position: "relative", paddingBottom: "20px" }}>
                <div className="staff-card-actions">
                  <button
                    className="icon-only-btn edit-staff-btn"
                    onClick={() => handleEditStaff(s)}
                    title="Edit Staff Member"
                    type="button"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button 
                    className="icon-only-btn delete-staff-btn"
                    onClick={() => setConfirmDeleteId(uniqueId)}
                    title="Remove Staff Member"
                    type="button"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="staff-avatar">
                  {getInitials(s.name)}
                </div>

                <h3>{s.name}</h3>
                <span className="staff-role" style={{ display: "block", marginBottom: "4px" }}>
                  {s.roleCategory} {s.age ? `• Age ${s.age}` : ""}
                </span>
                
                <div className="staff-meta" style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Clock size={14} style={{ color: "#64748b" }} />
                  <span className="staff-shift">{s.shift || "Morning Shift"}</span>
                </div>

                {isConfirming && (
                  <div className="delete-confirmation-row">
                    <p>Confirm deletion?</p>
                    <div>
                      <button className="confirm-btn" onClick={() => handleDeleteStaff(s)}>
                        Confirm
                      </button>
                      <button className="cancel-btn" onClick={cancelDelete}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

            {workingStaff.length === 0 && (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "#777", padding: "16px 0" }}>
                {staffList.length === 0 
                  ? "No personnel registered yet. Click 'Add Staff' to create a profile." 
                  : "No working staff or students found matching your search."}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Creation Modal View Layout */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => { setIsModalOpen(false); setEditingStaff(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingStaff ? "Edit Staff Member" : "Add New Staff Member"}</h2>
              <button className="close-btn" onClick={() => { setIsModalOpen(false); setEditingStaff(null); }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddStaffSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Ramon Fuentes"
                  required
                />
              </div>

              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  placeholder="e.g. 34"
                  min="18"
                  max="100"
                />
              </div>

              <div className="form-group">
                <label>Role Category</label>
                <div className="scroll-select-group">
                  {roleOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`option-pill ${formData.roleCategory === option ? "active" : ""}`}
                      onClick={() => handleOptionSelect("roleCategory", option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Work Shift</label>
                <div className="scroll-select-group">
                  {shiftOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`option-pill ${formData.shift === option ? "active" : ""}`}
                      onClick={() => handleOptionSelect("shift", option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="cancel-btn" onClick={() => { setIsModalOpen(false); setEditingStaff(null); }}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingStaff ? "Update Profile" : "Add Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Staff;
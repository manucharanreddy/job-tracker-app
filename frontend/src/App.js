import React, { useEffect, useState } from "react";
import "./App.css";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = "http://localhost:8080/api/jobs";

function App() {
  const [jobs, setJobs] = useState([]);
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("Applied");
  const [appliedDate, setAppliedDate] = useState("");
  const [notes, setNotes] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [darkMode, setDarkMode] = useState(false);

  const [animatedTotal, setAnimatedTotal] = useState(0);

  // FETCH
  const fetchJobs = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setJobs(data);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // COUNTS
  const counts = {
    Applied: jobs.filter((j) => j.status === "Applied").length,
    Pending: jobs.filter((j) => j.status === "Pending").length,
    Interview: jobs.filter((j) => j.status === "Interview").length,
    Rejected: jobs.filter((j) => j.status === "Rejected").length,
    Selected: jobs.filter((j) => j.status === "Selected").length,
  };

  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  // 🔥 COUNTER ANIMATION
  useEffect(() => {
    let start = 0;
    const duration = 800;
    const step = total / (duration / 20);

    const interval = setInterval(() => {
      start += step;
      if (start >= total) {
        start = total;
        clearInterval(interval);
      }
      setAnimatedTotal(Math.floor(start));
    }, 20);

    return () => clearInterval(interval);
  }, [total]);

  const chartData = Object.keys(counts).map((key) => ({
    name: key,
    value: counts[key],
  }));

  const COLORS = ["#4facfe", "#fbc531", "#9b59b6", "#e74c3c", "#2ecc71"];

  // SAVE
  const saveJob = async () => {
    const payload = {
      companyName,
      role,
      status,
      appliedDate,
      notes,
    };

    if (editingId) {
      await fetch(`${API_URL}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      toast.success("Job updated ✅");
    } else {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      toast.success("Job added 🚀");
    }

    fetchJobs();
    setEditingId(null);
    setCompanyName("");
    setRole("");
    setStatus("Applied");
    setAppliedDate("");
    setNotes("");
  };

  // DELETE
  const deleteJob = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    toast.error("Job deleted ❌");
    fetchJobs();
  };

  const startEdit = (job) => {
    setEditingId(job.id);
    setCompanyName(job.companyName);
    setRole(job.role);
    setStatus(job.status);
    setAppliedDate(job.appliedDate);
    setNotes(job.notes);
  };

  const filteredJobs = jobs
    .filter((job) =>
      job.companyName.toLowerCase().includes(search.toLowerCase())
    )
    .filter((job) => (filter === "All" ? true : job.status === filter));

  // CENTER LABEL
  const renderCenterLabel = () => (
    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
      <tspan className="center-number">{animatedTotal}</tspan>
      <tspan x="50%" dy="20" className="center-text">
        Total
      </tspan>
    </text>
  );

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <ToastContainer />

      {/* HEADER */}
      <div className="header">
        <h1 className="title">Job Tracker 🚀</h1>

        <button
          className="dark-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? "☀" : "🌙"}
        </button>
      </div>

      {/* SEARCH */}
      <div className="search-wrapper">
        <input
          placeholder="Search by company name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* GRID */}
      <div className="grid">
        {/* ANALYTICS */}
        <div className="glass-card">
          <h3>Analytics</h3>

          <div className="chart-center">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    innerRadius={50}
                    outerRadius={80}
                    animationDuration={800}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index]} />
                    ))}
                  </Pie>

                  {renderCenterLabel()}
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-label-grid">
            {chartData.map((d, i) => (
              <div key={i} className="chart-item">
                <span style={{ color: COLORS[i] }}>●</span> {d.name}: {d.value}
              </div>
            ))}
          </div>
        </div>

        {/* ADD JOB */}
        <div className="glass-card">
          <h3>{editingId ? "Update Job" : "Add Job"}</h3>

          <input
            placeholder="Company Name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />

          <input
            placeholder="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />

          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>Applied</option>
            <option>Pending</option>
            <option>Interview</option>
            <option>Rejected</option>
            <option>Selected</option>
          </select>

          <input
            type="date"
            value={appliedDate}
            onChange={(e) => setAppliedDate(e.target.value)}
          />

          <input
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <button onClick={saveJob}>
            {editingId ? "Update Job" : "Add Job"}
          </button>
        </div>

        {/* JOB LIST */}
        <div className="glass-card">
          <div className="list-header">
            <h3>Applied Jobs</h3>

            <select
              className="small-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Applied</option>
              <option>Pending</option>
              <option>Interview</option>
              <option>Rejected</option>
              <option>Selected</option>
            </select>
          </div>

          <ul>
            {filteredJobs.map((job) => (
              <li key={job.id}>
                <span>
                  <strong>{job.companyName}</strong>
                  <br />
                  <small>
                    {job.role} •{" "}
                    <span className={`badge ${job.status.toLowerCase()}`}>
                      {job.status}
                    </span>
                  </small>
                </span>

                <div className="btn-group">
                  <button onClick={() => startEdit(job)}>Edit</button>
                  <button onClick={() => deleteJob(job.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
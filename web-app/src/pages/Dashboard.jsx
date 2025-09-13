import React, { useEffect, useState } from "react";

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError("");
      try {
        // Replace with your actual API endpoint
        const res = await fetch("/api/admin/summary", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || "Failed to fetch dashboard data");
        }
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      {loading && <div>Loading dashboard...</div>}
      {error && <div className="text-red-600">{error}</div>}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Total Issues</div>
            <div className="text-2xl">{summary.totalIssues ?? 0}</div>
          </div>
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Open Issues</div>
            <div className="text-2xl">{summary.openIssues ?? 0}</div>
          </div>
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Resolved Issues</div>
            <div className="text-2xl">{summary.resolvedIssues ?? 0}</div>
          </div>
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Total Users</div>
            <div className="text-2xl">{summary.totalUsers ?? 0}</div>
          </div>
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Active Staff</div>
            <div className="text-2xl">{summary.activeStaff ?? 0}</div>
          </div>
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Departments</div>
            <div className="text-2xl">{summary.departments ?? 0}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
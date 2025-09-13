import React, { useEffect, useState } from "react";

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError("");
      try {
        // Replace with your actual API endpoint
        const res = await fetch("/api/admin/analytics", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || "Failed to fetch analytics");
        }
        const data = await res.json();
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Analytics</h1>
      {loading && <div>Loading analytics...</div>}
      {error && <div className="text-red-600">{error}</div>}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Total Issues</div>
            <div className="text-2xl">{stats.totalIssues ?? 0}</div>
          </div>
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Resolved Issues</div>
            <div className="text-2xl">{stats.resolvedIssues ?? 0}</div>
          </div>
          <div className="bg-white rounded shadow p-4">
            <div className="text-lg font-semibold">Active Users</div>
            <div className="text-2xl">{stats.activeUsers ?? 0}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
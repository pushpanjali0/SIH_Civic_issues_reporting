import React, { useEffect, useState } from "react";

const Issues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchIssues = async () => {
      setLoading(true);
      setError("");
      try {
        // Replace with your actual API endpoint
        const res = await fetch("/api/issues", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || "Failed to fetch issues");
        }
        const data = await res.json();
        setIssues(data.issues || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Issues</h1>
      {loading && <div>Loading issues...</div>}
      {error && <div className="text-red-600">{error}</div>}
      {!loading && !error && (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded shadow">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">Title</th>
                <th className="py-2 px-4 border-b">Status</th>
                <th className="py-2 px-4 border-b">Reported By</th>
                <th className="py-2 px-4 border-b">Date</th>
              </tr>
            </thead>
            <tbody>
              {issues.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-4">
                    No issues found.
                  </td>
                </tr>
              )}
              {issues.map((issue) => (
                <tr key={issue._id}>
                  <td className="py-2 px-4 border-b">{issue.title}</td>
                  <td className="py-2 px-4 border-b">{issue.status}</td>
                  <td className="py-2 px-4 border-b">{issue.reportedBy?.name || "N/A"}</td>
                  <td className="py-2 px-4 border-b">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Issues;
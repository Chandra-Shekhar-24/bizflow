import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { formatDateTime } from "../utils/format";
import TableSkeleton from "../components/TableSkeleton";

const ACTION_STYLES = {
  PRODUCT_CREATED: "badge-green",
  PRODUCT_UPDATED: "badge-amber",
  PRODUCT_DELETED: "badge-red",
  SALE_CREATED: "badge-green",
  INVENTORY_UPDATED: "badge-amber",
  EXPENSE_CREATED: "badge-green",
  EXPENSE_UPDATED: "badge-amber",
  EXPENSE_DELETED: "badge-red",
};

export default function Activity() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/activity");
      setLogs(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="card">
      <div className="card-header">
        <h2>Activity Log</h2>
        <span className="badge badge-gray">{logs.length} entries</span>
      </div>
      {logs.length === 0 ? (
        <div className="empty">No activity yet</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Action</th>
                <th>Description</th>
                <th>User</th>
                <th>Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>
                    <span className={"badge " + (ACTION_STYLES[log.action] || "badge-gray")}>
                      {log.action.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td>{log.description || "-"}</td>
                  <td>{log.username || "Demo User"}</td>
                  <td>{formatDateTime(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
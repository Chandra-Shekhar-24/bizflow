import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import api from "../services/api";
import { formatINR, formatDateTime } from "../utils/format";

const PIE_COLORS = ["#2563eb", "#16a34a", "#d97706", "#7c3aed", "#dc2626"];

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

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [s, rev, exp, top, act] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/dashboard/monthly-revenue"),
        api.get("/dashboard/monthly-expenses"),
        api.get("/dashboard/top-products"),
        api.get("/activity"),
      ]);

      setSummary(s.data);
      setTopProducts(top.data);
      setActivity(act.data.slice(0, 5));

      const expMap = {};
      (exp.data || []).forEach((e) => {
        expMap[e.month] = Number(e.expenses) || 0;
      });

      const merged = (rev.data || []).map((r) => ({
        month: r.month,
        revenue: Number(r.revenue) || 0,
        expenses: expMap[r.month] || 0,
      }));
      setMonthly(merged);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!summary) return <div className="empty">No data available</div>;

  return (
    <div>
      <div className="kpi-grid">
        <Kpi label="Total Revenue" value={formatINR(summary.totalRevenue)} cls="green" />
        <Kpi label="Total Expenses" value={formatINR(summary.totalExpenses)} cls="red" />
        <Kpi label="Net Profit" value={formatINR(summary.netProfit)} cls="green" />
        <Kpi label="Total Products" value={summary.totalProducts} />
        <Kpi label="Low Stock Items" value={summary.lowStockItems} cls="amber" />
        <Kpi label="Total Sales" value={summary.totalSales} />
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Monthly Revenue vs Expenses (Last 6 Months)</h2>
        </div>
        <div className="card-body">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => formatINR(v)} />
              <Legend />
              <Bar dataKey="revenue" name="Revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#dc2626" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <div className="card-header">
            <h2>Top-Selling Products</h2>
          </div>
          <div className="card-body">
            {topProducts.length === 0 ? (
              <div className="empty">No sales yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={topProducts}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={(e) => e.name}
                  >
                    {topProducts.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Recent Activity</h2>
          </div>
          <div className="card-body">
            {activity.length === 0 ? (
              <div className="empty">No recent activity</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {activity.map((log) => (
                  <div key={log.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, paddingBottom: 10, borderBottom: "1px solid #e2e8f0" }}>
                    <div>
                      <span className={"badge " + (ACTION_STYLES[log.action] || "badge-gray")} style={{ marginRight: 8 }}>
                        {log.action.replace(/_/g, " ")}
                      </span>
                      <span style={{ fontSize: 13 }}>{log.description}</span>
                    </div>
                    <span style={{ fontSize: 12, color: "#64748b", whiteSpace: "nowrap" }}>
                      {formatDateTime(log.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, cls }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className={"kpi-value " + (cls || "")}>{value}</div>
    </div>
  );
}
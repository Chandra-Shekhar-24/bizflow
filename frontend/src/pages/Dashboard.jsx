import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api from "../services/api";
import { formatINR } from "../utils/format";

const PIE_COLORS = ["#2563eb", "#16a34a", "#d97706", "#7c3aed", "#dc2626"];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [s, m, t] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/dashboard/monthly-revenue"),
        api.get("/dashboard/top-products"),
      ]);
      setSummary(s.data);
      setMonthly(m.data);
      setTopProducts(t.data);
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
          <h2>Monthly Revenue (Last 6 Months)</h2>
        </div>
        <div className="card-body">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => formatINR(v)} />
              <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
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
            <h2>Revenue Breakdown</h2>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                layout="vertical"
                data={[
                  { name: "Revenue", value: Number(summary.totalRevenue) },
                  { name: "Expenses", value: Number(summary.totalExpenses) },
                  { name: "Profit", value: Number(summary.netProfit) },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" fontSize={12} />
                <YAxis type="category" dataKey="name" fontSize={12} width={80} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  <Cell fill="#2563eb" />
                  <Cell fill="#dc2626" />
                  <Cell fill="#16a34a" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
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
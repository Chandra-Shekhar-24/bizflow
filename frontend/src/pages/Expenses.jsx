import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import api from "../services/api";
import { formatINR, formatDate } from "../utils/format";
import TableSkeleton from "../components/TableSkeleton";

const EMPTY = { category: "", description: "", amount: "", expenseDate: "" };

function toLocalInput(dt) {
  if (!dt) return "";
  const d = new Date(dt);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/expenses");
      setExpenses(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  const categories = useMemo(
    () => [...new Set(expenses.map((e) => e.category).filter(Boolean))],
    [expenses]
  );

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (
        search &&
        !e.category?.toLowerCase().includes(search.toLowerCase()) &&
        !e.description?.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      if (category !== "all" && e.category !== category) return false;
      if (fromDate) {
        const from = new Date(fromDate);
        const d = new Date(e.expenseDate);
        if (d < from) return false;
      }
      if (toDate) {
        const to = new Date(toDate);
        to.setHours(23, 59, 59, 999);
        const d = new Date(e.expenseDate);
        if (d > to) return false;
      }
      return true;
    });
  }, [expenses, search, category, fromDate, toDate]);

  const totalFiltered = useMemo(
    () => filtered.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [filtered]
  );

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY, expenseDate: toLocalInput(new Date()) });
    setErrors({});
    setFieldErrors({});
    setModalOpen(true);
  }

  function openEdit(e) {
    setEditing(e);
    setForm({
      category: e.category || "",
      description: e.description || "",
      amount: String(e.amount),
      expenseDate: toLocalInput(e.expenseDate),
    });
    setErrors({});
    setFieldErrors({});
    setModalOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.category.trim()) e.category = "Category is required";
    if (form.amount === "" || Number(form.amount) <= 0)
      e.amount = "Amount must be greater than zero";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function save() {
    if (!validate()) return;
    setSaving(true);
    setFieldErrors({});
    const payload = {
      category: form.category.trim(),
      description: form.description.trim() || null,
      amount: Number(form.amount),
      expenseDate: form.expenseDate ? new Date(form.expenseDate).toISOString().slice(0, 19) : null,
    };
    try {
      if (editing) {
        await api.put(`/expenses/${editing.id}`, payload);
        toast.success("Expense updated");
      } else {
        await api.post("/expenses", payload);
        toast.success("Expense added");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
        toast.error(err.message || "Validation failed");
      } else {
        toast.error(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirmDelete) return;
    try {
      await api.delete(`/expenses/${confirmDelete.id}`);
      toast.success("Expense deleted");
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={6} />;

  const getFieldError = (field) => fieldErrors[field] || errors[field];

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div className="toolbar">
            <div style={{ position: "relative" }}>
              <Search
                size={15}
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                className="input"
                style={{ paddingLeft: 32 }}
                placeholder="Search expenses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="input"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              title="From date"
              style={{ width: 150 }}
            />
            <input
              type="date"
              className="input"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              title="To date"
              style={{ width: 150 }}
            />
            <span className="badge badge-gray">
              Total: {formatINR(totalFiltered)}
            </span>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={15} /> Add Expense
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">No expenses match your filters</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td>{e.id}</td>
                    <td>{formatDate(e.expenseDate)}</td>
                    <td>
                      <span className="badge badge-amber">{e.category}</span>
                    </td>
                    <td>{e.description || "-"}</td>
                    <td>
                      <b>{formatINR(e.amount)}</b>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="btn btn-sm"
                          onClick={() => openEdit(e)}
                          aria-label={`Edit expense ${e.category}`}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => setConfirmDelete(e)}
                          aria-label={`Delete expense ${e.category}`}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(ev) => ev.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? "Edit Expense" : "Add Expense"}</h3>
              <button className="icon-btn" onClick={() => setModalOpen(false)} aria-label="Close modal">
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field full">
                  <label>Category</label>
                  <input
                    className={"input" + (getFieldError("category") ? " error" : "")}
                    value={form.category}
                    onChange={(ev) =>
                      setForm({ ...form, category: ev.target.value })
                    }
                    placeholder="Rent, Utilities, Packaging..."
                  />
                  {getFieldError("category") && (
                    <div className="form-error">{getFieldError("category")}</div>
                  )}
                </div>
                <div className="form-field full">
                  <label>Description</label>
                  <input
                    className="input"
                    value={form.description}
                    onChange={(ev) =>
                      setForm({ ...form, description: ev.target.value })
                    }
                    placeholder="Optional note"
                  />
                </div>
                <div className="form-field">
                  <label>Amount (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    className={"input" + (getFieldError("amount") ? " error" : "")}
                    value={form.amount}
                    onChange={(ev) =>
                      setForm({ ...form, amount: ev.target.value })
                    }
                  />
                  {getFieldError("amount") && (
                    <div className="form-error">{getFieldError("amount")}</div>
                  )}
                </div>
                <div className="form-field">
                  <label>Expense Date</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={form.expenseDate}
                    onChange={(ev) =>
                      setForm({ ...form, expenseDate: ev.target.value })
                    }
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={save}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={(ev) => ev.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete Expense</h3>
              <button
                className="icon-btn"
                onClick={() => setConfirmDelete(null)}
                aria-label="Close delete confirmation"
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to delete{" "}
                <b>
                  {confirmDelete.category} — {formatINR(confirmDelete.amount)}
                </b>
                ?
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={remove}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import api from "../services/api";
import { formatINR, formatDate } from "../utils/format";

const EMPTY = { category: "", description: "", amount: "" };

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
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
      return true;
    });
  }, [expenses, search, category]);

  const totalFiltered = useMemo(
    () => filtered.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [filtered]
  );

  function openAdd() {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(e) {
    setEditing(e);
    setForm({
      category: e.category || "",
      description: e.description || "",
      amount: String(e.amount),
    });
    setErrors({});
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
    const payload = {
      category: form.category.trim(),
      description: form.description.trim() || null,
      amount: Number(form.amount),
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
      toast.error(err.message);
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

  if (loading) return <div className="loading">Loading expenses...</div>;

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
            <span className="badge badge-gray">
              Total: {formatINR(totalFiltered)}
            </span>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={15} /> Add Expense
          </button>
        </div>

        <div className="table-wrap">
          {filtered.length === 0 ? (
            <div className="empty">No expenses match your filters</div>
          ) : (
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
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => setConfirmDelete(e)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(ev) => ev.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? "Edit Expense" : "Add Expense"}</h3>
              <button className="icon-btn" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field full">
                  <label>Category</label>
                  <input
                    className={"input" + (errors.category ? " error" : "")}
                    value={form.category}
                    onChange={(ev) =>
                      setForm({ ...form, category: ev.target.value })
                    }
                    placeholder="Rent, Utilities, Packaging..."
                  />
                  {errors.category && (
                    <div className="form-error">{errors.category}</div>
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
                <div className="form-field full">
                  <label>Amount (INR)</label>
                  <input
                    type="number"
                    className={"input" + (errors.amount ? " error" : "")}
                    value={form.amount}
                    onChange={(ev) =>
                      setForm({ ...form, amount: ev.target.value })
                    }
                  />
                  {errors.amount && (
                    <div className="form-error">{errors.amount}</div>
                  )}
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
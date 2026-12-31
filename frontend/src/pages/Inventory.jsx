import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import api from "../services/api";
import { formatINR } from "../utils/format";
import TableSkeleton from "../components/TableSkeleton";

const EMPTY = {
  name: "",
  category: "",
  unitPrice: "",
  stockQuantity: "",
  reorderLevel: "",
};

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/products");
      setProducts(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (category !== "all" && p.category !== category) return false;
      const low = p.stockQuantity <= p.reorderLevel;
      if (stockFilter === "low" && !low) return false;
      if (stockFilter === "ok" && low) return false;
      return true;
    });
  }, [products, search, category, stockFilter]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setFieldErrors({});
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category || "",
      unitPrice: String(p.unitPrice),
      stockQuantity: String(p.stockQuantity),
      reorderLevel: String(p.reorderLevel),
    });
    setErrors({});
    setFieldErrors({});
    setModalOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (form.unitPrice === "" || Number(form.unitPrice) < 0)
      e.unitPrice = "Price must be 0 or greater";
    if (form.stockQuantity === "" || Number(form.stockQuantity) < 0)
      e.stockQuantity = "Stock must be 0 or greater";
    if (form.reorderLevel === "" || Number(form.reorderLevel) < 0)
      e.reorderLevel = "Reorder level must be 0 or greater";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function save() {
    if (!validate()) return;
    setSaving(true);
    setFieldErrors({});
    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      unitPrice: Number(form.unitPrice),
      stockQuantity: Number(form.stockQuantity),
      reorderLevel: Number(form.reorderLevel),
    };
    try {
      if (editing) {
        await api.put(`/products/${editing.id}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/products", payload);
        toast.success("Product added");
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
    setDeleteError("");
    try {
      await api.delete(`/products/${confirmDelete.id}`);
      toast.success("Product deleted");
      setConfirmDelete(null);
      load();
    } catch (err) {
      const msg = err.message || "Failed to delete product";
      setDeleteError(msg);
      toast.error(msg);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={8} />;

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
                placeholder="Search products..."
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
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              className="input"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
            >
              <option value="all">All Stock</option>
              <option value="low">Low Stock</option>
              <option value="ok">In Stock</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={15} /> Add Product
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">No products match your filters</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Stock</th>
                  <th>Reorder Level</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const low = p.stockQuantity <= p.reorderLevel;
                  return (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>{p.category || "-"}</td>
                      <td>{formatINR(p.unitPrice)}</td>
                      <td>{p.stockQuantity}</td>
                      <td>{p.reorderLevel}</td>
                      <td>
                        {low ? (
                          <span className="badge badge-red">Low Stock</span>
                        ) : (
                          <span className="badge badge-green">In Stock</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            className="btn btn-sm"
                            onClick={() => openEdit(p)}
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => setConfirmDelete(p)}
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? "Edit Product" : "Add Product"}</h3>
              <button className="icon-btn" onClick={() => setModalOpen(false)} aria-label="Close modal">
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field full">
                  <label>Product Name</label>
                  <input
                    className={"input" + (getFieldError("name") ? " error" : "")}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  {getFieldError("name") && (
                    <div className="form-error">{getFieldError("name")}</div>
                  )}
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <input
                    className="input"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Unit Price (INR)</label>
                  <input
                    type="number"
                    className={"input" + (getFieldError("unitPrice") ? " error" : "")}
                    value={form.unitPrice}
                    onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                  />
                  {getFieldError("unitPrice") && (
                    <div className="form-error">{getFieldError("unitPrice")}</div>
                  )}
                </div>
                <div className="form-field">
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    className={"input" + (getFieldError("stockQuantity") ? " error" : "")}
                    value={form.stockQuantity}
                    onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                  />
                  {getFieldError("stockQuantity") && (
                    <div className="form-error">{getFieldError("stockQuantity")}</div>
                  )}
                </div>
                <div className="form-field">
                  <label>Reorder Level</label>
                  <input
                    type="number"
                    className={"input" + (getFieldError("reorderLevel") ? " error" : "")}
                    value={form.reorderLevel}
                    onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
                  />
                  {getFieldError("reorderLevel") && (
                    <div className="form-error">{getFieldError("reorderLevel")}</div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete Product</h3>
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
                Are you sure you want to delete <b>{confirmDelete.name}</b>? This action cannot be undone.
              </p>
              {deleteError && (
                <div style={{ color: "#dc2626", marginTop: 12, padding: "8px 12px", background: "#fee2e2", borderRadius: 6, fontSize: 13 }}>
                  {deleteError}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={remove}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
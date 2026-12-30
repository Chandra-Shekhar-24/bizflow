import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import api from "../services/api";
import { formatINR } from "../utils/format";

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
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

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
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirmDelete) return;
    try {
      await api.delete(`/products/${confirmDelete.id}`);
      toast.success("Product deleted");
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <div className="loading">Loading inventory...</div>;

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
                <option key={c} value={c}>
                  {c}
                </option>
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

        <div className="table-wrap">
          {filtered.length === 0 ? (
            <div className="empty">No products match your filters</div>
          ) : (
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
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => setConfirmDelete(p)}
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
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? "Edit Product" : "Add Product"}</h3>
              <button className="icon-btn" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field full">
                  <label>Product Name</label>
                  <input
                    className={"input" + (errors.name ? " error" : "")}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  {errors.name && <div className="form-error">{errors.name}</div>}
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <input
                    className="input"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Unit Price (INR)</label>
                  <input
                    type="number"
                    className={"input" + (errors.unitPrice ? " error" : "")}
                    value={form.unitPrice}
                    onChange={(e) =>
                      setForm({ ...form, unitPrice: e.target.value })
                    }
                  />
                  {errors.unitPrice && (
                    <div className="form-error">{errors.unitPrice}</div>
                  )}
                </div>
                <div className="form-field">
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    className={"input" + (errors.stockQuantity ? " error" : "")}
                    value={form.stockQuantity}
                    onChange={(e) =>
                      setForm({ ...form, stockQuantity: e.target.value })
                    }
                  />
                  {errors.stockQuantity && (
                    <div className="form-error">{errors.stockQuantity}</div>
                  )}
                </div>
                <div className="form-field">
                  <label>Reorder Level</label>
                  <input
                    type="number"
                    className={"input" + (errors.reorderLevel ? " error" : "")}
                    value={form.reorderLevel}
                    onChange={(e) =>
                      setForm({ ...form, reorderLevel: e.target.value })
                    }
                  />
                  {errors.reorderLevel && (
                    <div className="form-error">{errors.reorderLevel}</div>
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
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete Product</h3>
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
                <b>{confirmDelete.name}</b>? This action cannot be undone.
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
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api from "../services/api";
import { getUser } from "../services/auth";

const MAX_UNITS = 4;

export default function Units() {
  const user = getUser();
  const [shopId, setShopId] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.shopId) {
      setLoading(false);
      return;
    }
    setShopId(user.shopId);
    loadUnits(user.shopId);
  }, []);

  async function loadUnits(sid) {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/shops/${sid}/units`);
      setUnits(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load units");
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setName("");
    setShowModal(true);
  }

  function openEdit(u) {
    setEditing(u);
    setName(u.name);
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Unit name is required");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/units/${editing.id}`, { shopId, name: trimmed });
        toast.success("Unit updated");
      } else {
        await api.post(`/shops/${shopId}/units`, { name: trimmed });
        toast.success("Unit created");
      }
      setShowModal(false);
      await loadUnits(shopId);
    } catch (err) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(u) {
    if (!window.confirm(`Delete unit "${u.name}"?`)) return;
    try {
      await api.delete(`/units/${u.id}`);
      toast.success("Unit deleted");
      await loadUnits(shopId);
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  }

  if (!user?.shopId) {
    return (
      <div className="card">
        <div className="card-body empty">
          Your account is not linked to a shop. Units are only available for shop owners.
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <div className="card-header">
          <h2>Units ({units.length}/{MAX_UNITS})</h2>
          <button
            className="btn btn-primary"
            onClick={openCreate}
            disabled={units.length >= MAX_UNITS}
            title={units.length >= MAX_UNITS ? "Maximum 4 units per shop" : ""}
          >
            <Plus size={16} /> Add Unit
          </button>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading units...</div>
          ) : error ? (
            <div className="form-error">{error}</div>
          ) : units.length === 0 ? (
            <div className="empty">No units yet. Click "Add Unit" to create your first branch.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Unit Name</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {units.map((u, i) => (
                    <tr key={u.id}>
                      <td>{i + 1}</td>
                      <td>{u.name}</td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button className="icon-btn" onClick={() => openEdit(u)} title="Edit">
                          <Pencil size={16} />
                        </button>
                        <button className="icon-btn" onClick={() => handleDelete(u)} title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => !saving && setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? "Edit Unit" : "Add Unit"}</h3>
              <button className="icon-btn" onClick={() => !saving && setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-field">
                  <label>Unit Name</label>
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Karol Bagh Branch"
                    autoFocus
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : editing ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
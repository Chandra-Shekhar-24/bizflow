import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Save, RotateCcw } from "lucide-react";
import api from "../services/api";
import TableSkeleton from "../components/TableSkeleton";
import { formatINR } from "../utils/format";

export default function Workspace() {
  const [products, setProducts] = useState([]);
  const [original, setOriginal] = useState({});
  const [dirtyIds, setDirtyIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/products");
      setProducts(res.data);
      const map = {};
      res.data.forEach((p) => {
        map[p.id] = {
          unitPrice: String(p.unitPrice),
          stockQuantity: String(p.stockQuantity),
          reorderLevel: String(p.reorderLevel),
        };
      });
      setOriginal(map);
      setDirtyIds(new Set());
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  function updateCell(id, field, value) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
    const orig = original[id];
    const nextDirty = new Set(dirtyIds);
    const changed =
      String(value) !== String(orig[field]) ||
      ["unitPrice", "stockQuantity", "reorderLevel"].some(
        (f) => String(p_get(id, f)) !== String(orig[f])
      );
    if (changed) nextDirty.add(id);
    else nextDirty.delete(id);
    setDirtyIds(nextDirty);
  }

  function p_get(id, field) {
    const found = products.find((p) => p.id === id);
    return found ? found[field] : "";
  }

  function isInvalid(p) {
    return (
      Number(p.unitPrice) < 0 ||
      Number(p.stockQuantity) < 0 ||
      Number(p.reorderLevel) < 0 ||
      p.unitPrice === "" ||
      p.stockQuantity === "" ||
      p.reorderLevel === ""
    );
  }

  function totalValue(p) {
    const price = Number(p.unitPrice) || 0;
    const stock = Number(p.stockQuantity) || 0;
    return price * stock;
  }

  const filtered = useMemo(() => {
    if (!search) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }, [products, search]);

  async function saveAll() {
    if (dirtyIds.size === 0) {
      toast("No changes to save");
      return;
    }
    for (const id of dirtyIds) {
      const p = products.find((x) => x.id === id);
      if (isInvalid(p)) {
        toast.error(`Fix invalid values in ${p.name} before saving`);
        return;
      }
    }

    setSaving(true);
    let success = 0;
    let failed = 0;
    for (const id of dirtyIds) {
      const p = products.find((x) => x.id === id);
      try {
        await api.put(`/products/${id}`, {
          name: p.name,
          category: p.category,
          unitPrice: Number(p.unitPrice),
          stockQuantity: Number(p.stockQuantity),
          reorderLevel: Number(p.reorderLevel),
        });
        success++;
      } catch (err) {
        failed++;
        toast.error(`Failed to save ${p.name}: ${err.message}`);
      }
    }
    setSaving(false);
    if (success > 0) toast.success(`Saved ${success} product(s)`);
    if (failed === 0) load();
    else load();
  }

  function resetChanges() {
    const restored = products.map((p) => ({
      ...p,
      unitPrice: original[p.id]?.unitPrice ?? p.unitPrice,
      stockQuantity: original[p.id]?.stockQuantity ?? p.stockQuantity,
      reorderLevel: original[p.id]?.reorderLevel ?? p.reorderLevel,
    }));
    setProducts(restored);
    setDirtyIds(new Set());
    toast("Changes discarded");
  }

  if (loading) return <TableSkeleton rows={5} cols={8} />;

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div className="toolbar">
            <input
              className="input"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 240 }}
            />
            {dirtyIds.size > 0 && (
              <span className="badge badge-amber">
                {dirtyIds.size} unsaved change(s)
              </span>
            )}
          </div>
          <div className="sheet-actions">
            <button
              className="btn"
              onClick={resetChanges}
              disabled={dirtyIds.size === 0 || saving}
            >
              <RotateCcw size={14} /> Reset
            </button>
            <button
              className="btn btn-primary"
              onClick={saveAll}
              disabled={dirtyIds.size === 0 || saving}
            >
              <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="table-wrap">
          {filtered.length === 0 ? (
            <div className="empty">No products found</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th style={{ width: 50 }}>ID</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th style={{ width: 130 }}>Unit Price</th>
                  <th style={{ width: 110 }}>Stock</th>
                  <th style={{ width: 110 }}>Reorder</th>
                  <th style={{ width: 150 }}>Stock Value</th>
                  <th style={{ width: 110 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const dirty = dirtyIds.has(p.id);
                  const invalid = isInvalid(p);
                  const low =
                    Number(p.stockQuantity) <= Number(p.reorderLevel);
                  return (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>{p.category || "-"}</td>
                      <td>
                        <input
                          className={
                            "sheet-input" +
                            (invalid && Number(p.unitPrice) < 0
                              ? " invalid"
                              : "") +
                            (dirty ? " dirty" : "")
                          }
                          type="number"
                          value={p.unitPrice}
                          onChange={(e) =>
                            updateCell(p.id, "unitPrice", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          className={
                            "sheet-input" +
                            (invalid && Number(p.stockQuantity) < 0
                              ? " invalid"
                              : "") +
                            (dirty ? " dirty" : "")
                          }
                          type="number"
                          value={p.stockQuantity}
                          onChange={(e) =>
                            updateCell(p.id, "stockQuantity", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          className={
                            "sheet-input" +
                            (invalid && Number(p.reorderLevel) < 0
                              ? " invalid"
                              : "") +
                            (dirty ? " dirty" : "")
                          }
                          type="number"
                          value={p.reorderLevel}
                          onChange={(e) =>
                            updateCell(p.id, "reorderLevel", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <b>{formatINR(totalValue(p))}</b>
                      </td>
                      <td>
                        {low ? (
                          <span className="badge badge-red">Low Stock</span>
                        ) : (
                          <span className="badge badge-green">In Stock</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div
        style={{
          marginTop: 14,
          fontSize: 12,
          color: "#64748b",
          padding: "0 4px",
        }}
      >
        Tip: Edit Unit Price, Stock, or Reorder Level inline. Yellow cells =
        unsaved changes. Red cells = invalid values. Stock Value = Unit Price Ã—
        Stock (calculated automatically).
      </div>
    </div>
  );
}
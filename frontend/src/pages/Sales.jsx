import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Search } from "lucide-react";
import api from "../services/api";
import { formatINR, formatDateTime } from "../utils/format";
import TableSkeleton from "../components/TableSkeleton";

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [s, p] = await Promise.all([
        api.get("/sales"),
        api.get("/products"),
      ]);
      setSales(s.data);
      setProducts(p.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  const selectedProduct = useMemo(
    () => products.find((p) => String(p.id) === String(productId)),
    [products, productId]
  );

  const totalPreview =
    selectedProduct && Number(quantity) > 0
      ? Number(selectedProduct.unitPrice) * Number(quantity)
      : 0;

  const filtered = useMemo(() => {
    if (!search) return sales;
    const q = search.toLowerCase();
    return sales.filter(
      (s) =>
        s.product?.name?.toLowerCase().includes(q) ||
        String(s.id).includes(q) ||
        s.status?.toLowerCase().includes(q)
    );
  }, [sales, search]);

  function openAdd() {
    setProductId("");
    setQuantity("");
    setError("");
    setModalOpen(true);
  }

  async function submit() {
    setError("");
    if (!productId) {
      setError("Please select a product");
      return;
    }
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setError("Quantity must be greater than zero");
      return;
    }
    if (selectedProduct && qty > selectedProduct.stockQuantity) {
      setError(
        `Insufficient stock. Available: ${selectedProduct.stockQuantity}`
      );
      return;
    }

    setSaving(true);
    try {
      await api.post("/sales", { productId: Number(productId), quantity: qty });
      toast.success("Sale recorded and stock updated");
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={7} />;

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
                placeholder="Search sales..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={15} /> Add Sale
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">No sales found</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered
                  .slice()
                  .sort(
                    (a, b) => new Date(b.saleDate) - new Date(a.saleDate)
                  )
                  .map((s) => (
                    <tr key={s.id}>
                      <td>#{s.id}</td>
                      <td>{formatDateTime(s.saleDate)}</td>
                      <td>{s.product?.name || "-"}</td>
                      <td>{s.quantity}</td>
                      <td>{formatINR(s.unitPrice)}</td>
                      <td>
                        <b>{formatINR(s.totalAmount)}</b>
                      </td>
                      <td>
                        <span className="badge badge-green">{s.status}</span>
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
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Record Sale</h3>
              <button className="icon-btn" onClick={() => setModalOpen(false)} aria-label="Close modal">
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-field" style={{ marginBottom: 14 }}>
                <label>Product</label>
                <select
                  className="input"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatINR(p.unitPrice)} (stock:{" "}
                      {p.stockQuantity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field" style={{ marginBottom: 14 }}>
                <label>Quantity</label>
                <input
                  type="number"
                  className={"input" + (error ? " error" : "")}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0"
                />
              </div>

              {selectedProduct && (
                <div
                  style={{
                    background: "#f8fafc",
                    padding: "10px 12px",
                    borderRadius: 8,
                    fontSize: 13,
                    marginBottom: 12,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748b" }}>Available stock</span>
                    <b>{selectedProduct.stockQuantity}</b>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: 4,
                    }}
                  >
                    <span style={{ color: "#64748b" }}>Total amount</span>
                    <b>{formatINR(totalPreview)}</b>
                  </div>
                </div>
              )}

              {error && <div className="form-error">{error}</div>}
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={submit}
                disabled={saving}
              >
                {saving ? "Saving..." : "Record Sale"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
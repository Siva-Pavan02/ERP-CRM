import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Product } from '../../types';
import { getProductByIdApi, updateProductApi } from '../../api/product.api';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, MapPin, Tag, AlertTriangle, History, ArrowUpRight, ArrowDownRight, Edit2, X } from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { hasRole } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit product state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<any>({});
  const [editError, setEditError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchProductDetail = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await getProductByIdApi(id);
      if (res.success && res.data) {
        setProduct(res.data);
        setEditFormData({
          name: res.data.name,
          sku: res.data.sku,
          category: res.data.category,
          unitPrice: res.data.unitPrice,
          minStockAlert: res.data.minStockAlert,
          location: res.data.location,
        });
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to fetch product');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetail();
  }, [id]);

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setEditError(null);
    setIsUpdating(true);
    try {
      const res = await updateProductApi(id, editFormData);
      if (res.success) {
        setIsEditModalOpen(false);
        fetchProductDetail();
      }
    } catch (err: any) {
      setEditError(err.response?.data?.error?.message || 'Failed to update product');
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading product details...</div>;
  }

  if (error || !product) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="alert-error">{error || 'Product not found'}</div>
        <Link to="/products" className="btn btn-secondary btn-sm"><ArrowLeft size={16} /> Back to Catalog</Link>
      </div>
    );
  }

  const isLowStock = product.currentStock <= product.minStockAlert;

  return (
    <div>
      <div style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            <ArrowLeft size={16} /> Back to Inventory Catalog
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {product.name}
                <span className="badge badge-role" style={{ fontSize: '0.8rem' }}>SKU: {product.sku}</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                <Tag size={14} /> Category: <strong style={{ color: '#fff' }}>{product.category}</strong> &bull; Location: <strong style={{ color: '#fff' }}>{product.location}</strong>
              </p>
            </div>

            {hasRole(['ADMIN', 'WAREHOUSE']) && (
              <button onClick={() => setIsEditModalOpen(true)} className="btn btn-secondary">
                <Edit2 size={16} /> Edit Product
              </button>
            )}
          </div>
        </div>

        {/* Top Specs Card */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
          <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <div className="label">Unit Wholesale Price</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
              ₹{Number(product.unitPrice).toFixed(2)}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', border: isLowStock ? '1px solid var(--status-danger)' : undefined }}>
            <div className="label">Current Available Stock</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: isLowStock ? 'var(--status-danger)' : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {product.currentStock} units
              {isLowStock && <AlertTriangle size={18} color="var(--status-danger)" />}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <div className="label">Min Stock Threshold</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              {product.minStockAlert} units
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <div className="label">Warehouse Storage</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
              <MapPin size={16} color="var(--accent-secondary)" /> {product.location}
            </div>
          </div>
        </div>

        {/* Stock Movement Audit Log Table */}
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={18} color="var(--accent-primary)" /> Stock Movement Audit History
          </h3>

          {!product.stockMovements || product.stockMovements.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', padding: '1rem 0' }}>No stock movements recorded yet.</div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Movement Type</th>
                    <th>Quantity</th>
                    <th>Reason / Context</th>
                    <th>Recorded By</th>
                  </tr>
                </thead>
                <tbody>
                  {product.stockMovements.map((sm) => (
                    <tr key={sm.id}>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {new Date(sm.createdAt).toLocaleString()}
                      </td>
                      <td>
                        {sm.movementType === 'IN' ? (
                          <span className="badge badge-active" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                            <ArrowUpRight size={12} /> Stock IN
                          </span>
                        ) : (
                          <span className="badge badge-inactive" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                            <ArrowDownRight size={12} /> Stock OUT
                          </span>
                        )}
                      </td>
                      <td style={{ fontWeight: 700, color: sm.movementType === 'IN' ? 'var(--status-success)' : 'var(--status-danger)' }}>
                        {sm.movementType === 'IN' ? `+${sm.quantity}` : `-${sm.quantity}`}
                      </td>
                      <td style={{ fontSize: '0.875rem' }}>{sm.reason}</td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {sm.createdBy?.name} ({sm.createdBy?.role})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {isEditModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', padding: '1.75rem', borderRadius: 'var(--radius-lg)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Edit Product</h2>
              <button onClick={() => setIsEditModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            {editError && <div className="alert-error">{editError}</div>}

            <form onSubmit={handleUpdateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Product Name *</label>
                  <input className="input-field" value={editFormData.name} onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })} required />
                </div>
                <div>
                  <label className="label">SKU *</label>
                  <input className="input-field" value={editFormData.sku} onChange={(e) => setEditFormData({ ...editFormData, sku: e.target.value })} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Category *</label>
                  <input className="input-field" value={editFormData.category} onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })} required />
                </div>
                <div>
                  <label className="label">Unit Price (INR) *</label>
                  <input type="number" step="0.01" className="input-field" value={editFormData.unitPrice} onChange={(e) => setEditFormData({ ...editFormData, unitPrice: parseFloat(e.target.value) })} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Min Stock Alert Threshold *</label>
                  <input type="number" className="input-field" value={editFormData.minStockAlert} onChange={(e) => setEditFormData({ ...editFormData, minStockAlert: parseInt(e.target.value, 10) })} required />
                </div>
              </div>

              <div>
                <label className="label">Warehouse Location *</label>
                <input className="input-field" value={editFormData.location} onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })} required />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn btn-secondary" disabled={isUpdating}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isUpdating}>
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
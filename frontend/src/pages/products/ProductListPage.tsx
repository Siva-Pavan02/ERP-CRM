import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { getProductsApi, createProductApi, createStockMovementApi } from '../../api/product.api';
import { useAuth } from '../../context/AuthContext';
import { Search, PackagePlus, AlertTriangle, ArrowDownRight, ArrowUpRight, X } from 'lucide-react';

export const ProductListPage: React.FC = () => {
  const { hasRole } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Add Product Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    sku: '',
    category: '',
    unitPrice: 0,
    currentStock: 0,
    minStockAlert: 5,
    location: '',
  });

  // Stock Adjustment Modal State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [stockAdjustment, setStockAdjustment] = useState({
    quantity: 1,
    movementType: 'IN' as 'IN' | 'OUT',
    reason: '',
  });
  const [stockError, setStockError] = useState<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProductsApi({
        search,
        category: categoryFilter || undefined,
        lowStock: lowStockOnly,
        page,
        limit: 10,
      });
      if (res.success && res.data) {
        setProducts(res.data.products || []);
        setTotalPages(res.data.meta.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, categoryFilter, lowStockOnly, page]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    try {
      const res = await createProductApi({
        ...productForm,
        unitPrice: Number(productForm.unitPrice),
        currentStock: Number(productForm.currentStock),
        minStockAlert: Number(productForm.minStockAlert),
      });
      if (res.success) {
        setIsAddModalOpen(false);
        setProductForm({ name: '', sku: '', category: '', unitPrice: 0, currentStock: 0, minStockAlert: 5, location: '' });
        fetchProducts();
      }
    } catch (err: any) {
      setAddError(err.response?.data?.error?.message || 'Failed to create product');
    }
  };

  const handleStockAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setStockError(null);
    try {
      const res = await createStockMovementApi(selectedProduct.id, {
        quantity: Number(stockAdjustment.quantity),
        movementType: stockAdjustment.movementType,
        reason: stockAdjustment.reason,
      });
      if (res.success) {
        setSelectedProduct(null);
        setStockAdjustment({ quantity: 1, movementType: 'IN', reason: '' });
        fetchProducts();
      }
    } catch (err: any) {
      setStockError(err.response?.data?.error?.message || 'Failed to adjust stock');
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Product Catalog & Inventory</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Stock levels, warehouse locations, and inventory audit logs</p>
        </div>

        {hasRole(['ADMIN', 'WAREHOUSE']) && (
          <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary">
            <PackagePlus size={18} /> Add Product
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Search product name, SKU, category, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          type="button"
          onClick={() => setLowStockOnly(!lowStockOnly)}
          className={`btn ${lowStockOnly ? 'btn-danger' : 'btn-secondary'}`}
          style={{ gap: '0.35rem' }}
        >
          <AlertTriangle size={16} />
          {lowStockOnly ? 'Showing Low Stock Only' : 'Filter Low Stock'}
        </button>
      </div>

      {/* Products Table */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Product Name & SKU</th>
              <th>Category</th>
              <th>Unit Price (INR)</th>
              <th>Current Stock</th>
              <th>Warehouse Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                  Loading catalog inventory...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                  No product records match criteria.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const isLowStock = p.currentStock <= p.minStockAlert;
                return (
                  <tr key={p.id} style={{ background: isLowStock ? 'rgba(239, 68, 68, 0.05)' : undefined }}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 500 }}>
                        SKU: {p.sku}
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td style={{ fontWeight: 600 }}>₹{Number(p.unitPrice).toFixed(2)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1rem', fontWeight: 700, color: isLowStock ? 'var(--status-danger)' : 'var(--text-primary)' }}>
                          {p.currentStock} units
                        </span>
                        {isLowStock && (
                          <span className="badge badge-inactive" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.7rem' }}>
                            <AlertTriangle size={10} /> Low Stock (&le; {p.minStockAlert})
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{p.location}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link to={`/products/${p.id}`} className="btn btn-secondary btn-sm">
                          Logs
                        </Link>

                        {hasRole(['ADMIN', 'WAREHOUSE']) && (
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setStockAdjustment({ quantity: 1, movementType: 'IN', reason: '' });
                              setStockError(null);
                            }}
                            className="btn btn-primary btn-sm"
                          >
                            Adjust Stock
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem' }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Page {page} of {totalPages}</div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</button>
          <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', padding: '1.75rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Add New Product</h2>
              <button onClick={() => setIsAddModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            {addError && <div className="alert-error">{addError}</div>}

            <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Product Name *</label>
                  <input className="input-field" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
                </div>
                <div>
                  <label className="label">SKU / Code *</label>
                  <input className="input-field" value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} required placeholder="e.g. SK-101" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Category *</label>
                  <input className="input-field" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} required placeholder="Power Tools, Hardware..." />
                </div>
                <div>
                  <label className="label">Unit Price (INR) *</label>
                  <input type="number" step="0.01" className="input-field" value={productForm.unitPrice} onChange={(e) => setProductForm({ ...productForm, unitPrice: parseFloat(e.target.value) })} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Initial Stock *</label>
                  <input type="number" className="input-field" value={productForm.currentStock} onChange={(e) => setProductForm({ ...productForm, currentStock: parseInt(e.target.value, 10) })} required />
                </div>
                <div>
                  <label className="label">Min Stock Alert Threshold *</label>
                  <input type="number" className="input-field" value={productForm.minStockAlert} onChange={(e) => setProductForm({ ...productForm, minStockAlert: parseInt(e.target.value, 10) })} required />
                </div>
              </div>

              <div>
                <label className="label">Warehouse Location *</label>
                <input className="input-field" value={productForm.location} onChange={(e) => setProductForm({ ...productForm, location: e.target.value })} required placeholder="Warehouse A - Shelf 4" />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {selectedProduct && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '1.75rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.2rem' }}>Manual Stock Adjustment</h2>
              <button onClick={() => setSelectedProduct(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <div style={{ background: '#0f172a', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', border: '1px solid var(--border-color)', fontSize: '0.875rem' }}>
              <div><strong>{selectedProduct.name}</strong> ({selectedProduct.sku})</div>
              <div style={{ color: 'var(--text-secondary)' }}>Current Available Stock: <strong>{selectedProduct.currentStock}</strong></div>
            </div>

            {stockError && <div className="alert-error">{stockError}</div>}

            <form onSubmit={handleStockAdjust} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="label">Movement Type *</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className={`btn ${stockAdjustment.movementType === 'IN' ? 'btn-success' : 'btn-secondary'}`}
                    onClick={() => setStockAdjustment({ ...stockAdjustment, movementType: 'IN' })}
                  >
                    <ArrowUpRight size={16} /> Stock IN (+)
                  </button>
                  <button
                    type="button"
                    className={`btn ${stockAdjustment.movementType === 'OUT' ? 'btn-danger' : 'btn-secondary'}`}
                    onClick={() => setStockAdjustment({ ...stockAdjustment, movementType: 'OUT' })}
                  >
                    <ArrowDownRight size={16} /> Stock OUT (-)
                  </button>
                </div>
              </div>

              <div>
                <label className="label">Quantity *</label>
                <input
                  type="number"
                  min="1"
                  className="input-field"
                  value={stockAdjustment.quantity}
                  onChange={(e) => setStockAdjustment({ ...stockAdjustment, quantity: parseInt(e.target.value, 10) })}
                  required
                />
              </div>

              <div>
                <label className="label">Adjustment Reason *</label>
                <input
                  className="input-field"
                  placeholder="e.g., Stock purchase intake, Damaged item return, Inventory audit..."
                  value={stockAdjustment.reason}
                  onChange={(e) => setStockAdjustment({ ...stockAdjustment, reason: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setSelectedProduct(null)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Record Adjustment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

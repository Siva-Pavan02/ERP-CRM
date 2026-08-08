import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Customer, Product } from '../../types';
import { getCustomersApi } from '../../api/customer.api';
import { getProductsApi } from '../../api/product.api';
import { createChallanApi } from '../../api/challan.api';
import { ArrowLeft, Plus, Trash2, CheckCircle2 } from 'lucide-react';

export const ChallanCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  
  // Dynamic Line Items State
  const [items, setItems] = useState<Array<{ productId: string; quantity: number }>>([
    { productId: '', quantity: 1 },
  ]);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [custRes, prodRes] = await Promise.all([
          getCustomersApi({ limit: 100 }),
          getProductsApi({ limit: 100 }),
        ]);
        if (custRes.success) setCustomers(custRes.data.customers || []);
        if (prodRes.success) setProducts(prodRes.data.products || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAddItemRow = () => {
    setItems([...items, { productId: '', quantity: 1 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: 'productId' | 'quantity', value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const calculateGrandTotal = () => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    let totalQty = 0;
    let totalPrice = 0;

    items.forEach((item) => {
      if (item.productId && item.quantity > 0) {
        const p = productMap.get(item.productId);
        if (p) {
          totalQty += Number(item.quantity);
          totalPrice += Number(p.unitPrice) * Number(item.quantity);
        }
      }
    });

    return { totalQty, totalPrice };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedCustomerId) {
      setError('Please select a customer');
      return;
    }

    const validItems = items.filter((i) => i.productId && i.quantity > 0);
    if (validItems.length === 0) {
      setError('Please select at least one valid product with quantity > 0');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createChallanApi({
        customerId: selectedCustomerId,
        items: validItems.map((i) => ({ productId: i.productId, quantity: Number(i.quantity) })),
      });
      if (res.success && res.data) {
        navigate(`/challans/${res.data.id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to generate Sales Challan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const { totalQty, totalPrice } = calculateGrandTotal();
  const productMap = new Map(products.map((p) => [p.id, p]));

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/challans" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
          <ArrowLeft size={16} /> Back to Sales Challans
        </Link>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Create New Sales Challan</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Generate draft dispatch order with automatic snapshot preservation</p>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading catalog and customer directory...</div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Step 1: Customer Selection */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>1. Select Customer</h3>
            <div style={{ maxWidth: '500px' }}>
              <label className="label">Customer Business / Name *</label>
              <select
                className="select-field"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                required
              >
                <option value="">-- Choose Customer --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.businessName}) - {c.customerType}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Step 2: Line Items */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem' }}>2. Product Items Dispatch</h3>
              <button type="button" onClick={handleAddItemRow} className="btn btn-secondary btn-sm">
                <Plus size={16} /> Add Product Line
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {items.map((item, index) => {
                const selectedProd = productMap.get(item.productId);
                const lineTotal = selectedProd ? Number(selectedProd.unitPrice) * item.quantity : 0;

                return (
                  <div
                    key={index}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr 1fr 1fr 40px',
                      gap: '1rem',
                      alignItems: 'center',
                      background: '#0f172a',
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div>
                      <label className="label">Product *</label>
                      <select
                        className="select-field"
                        value={item.productId}
                        onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                        required
                      >
                        <option value="">-- Choose Product --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (SKU: {p.sku}) | Stock: {p.currentStock}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="label">Dispatch Qty *</label>
                      <input
                        type="number"
                        min="1"
                        className="input-field"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value, 10) || 1)}
                        required
                      />
                    </div>

                    <div>
                      <label className="label">Unit Price (INR)</label>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', paddingTop: '0.5rem' }}>
                        ₹{selectedProd ? Number(selectedProd.unitPrice).toFixed(2) : '0.00'}
                      </div>
                    </div>

                    <div>
                      <label className="label">Line Total</label>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', paddingTop: '0.5rem' }}>
                        ₹{lineTotal.toFixed(2)}
                      </div>
                    </div>

                    <div style={{ alignSelf: 'flex-end', marginBottom: '0.2rem' }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(index)}
                        disabled={items.length <= 1}
                        style={{ background: 'none', border: 'none', color: items.length <= 1 ? 'var(--text-muted)' : 'var(--status-danger)', cursor: items.length <= 1 ? 'not-allowed' : 'pointer' }}
                        title="Remove row"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary Bar */}
            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Total Quantity: <strong style={{ color: '#fff', fontSize: '1.1rem' }}>{totalQty} items</strong>
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Est. Total Amount: <span style={{ color: 'var(--accent-primary)', fontSize: '1.4rem' }}>₹{totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link to="/challans" className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }} disabled={isSubmitting}>
              <CheckCircle2 size={18} /> {isSubmitting ? 'Generating...' : 'Save Sales Challan (Draft)'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

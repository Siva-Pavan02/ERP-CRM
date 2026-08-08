import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { SalesChallan } from '../../types';
import { getChallanByIdApi, confirmChallanApi, cancelChallanApi } from '../../api/challan.api';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, CheckCircle2, XCircle, Printer, Building, ShieldCheck, AlertCircle } from 'lucide-react';

export const ChallanDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { hasRole } = useAuth();
  const [challan, setChallan] = useState<SalesChallan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchChallanDetail = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await getChallanByIdApi(id);
      if (res.success && res.data) {
        setChallan(res.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to fetch sales challan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallanDetail();
  }, [id]);

  const handleConfirmChallan = async () => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to CONFIRM this sales challan? This will automatically deduct stock items from inventory.')) {
      return;
    }

    setError(null);
    setActionMessage(null);
    setIsProcessing(true);
    try {
      const res = await confirmChallanApi(id);
      if (res.success) {
        setActionMessage('Challan confirmed successfully! Stock OUT movements have been logged.');
        fetchChallanDetail();
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to confirm challan due to stock constraint.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelChallan = async () => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to CANCEL this sales challan?')) {
      return;
    }

    setError(null);
    setActionMessage(null);
    setIsProcessing(true);
    try {
      const res = await cancelChallanApi(id);
      if (res.success) {
        setActionMessage('Sales challan cancelled.');
        fetchChallanDetail();
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to cancel sales challan.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading sales challan dispatch...</div>;
  }

  if (error && !challan) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="alert-error">{error}</div>
        <Link to="/challans" className="btn btn-secondary btn-sm"><ArrowLeft size={16} /> Back to Sales Challans</Link>
      </div>
    );
  }

  if (!challan) return null;

  const grandTotal = challan.items?.reduce((sum, item) => sum + Number(item.lineTotal), 0) || 0;

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/challans" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
          <ArrowLeft size={16} /> Back to Sales Challans
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              Sales Challan #{challan.challanNumber}
              <span className={`badge badge-${challan.status.toLowerCase()}`}>{challan.status}</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Generated on {new Date(challan.createdAt).toLocaleString()} by <strong>{challan.createdBy?.name}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button onClick={handlePrint} className="btn btn-secondary">
              <Printer size={16} /> Print Challan
            </button>

            {challan.status === 'DRAFT' && hasRole(['ADMIN', 'SALES', 'WAREHOUSE']) && (
              <button onClick={handleConfirmChallan} className="btn btn-success" disabled={isProcessing}>
                <CheckCircle2 size={16} /> {isProcessing ? 'Confirming...' : 'Confirm Challan (Deduct Stock)'}
              </button>
            )}

            {challan.status !== 'CANCELLED' && hasRole(['ADMIN', 'SALES']) && (
              <button onClick={handleCancelChallan} className="btn btn-danger" disabled={isProcessing}>
                <XCircle size={16} /> Cancel Challan
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="alert-error" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {actionMessage && (
        <div className="alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={18} /> {actionMessage}
        </div>
      )}

      {/* Main Challan Printable Layout */}
      <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
        {/* Header Block */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-primary)' }}>MINI ERP OPERATIONS</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Wholesale & Distribution Dispatch Slip</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>CHALLAN SLIP</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Number: {challan.challanNumber}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Date: {new Date(challan.createdAt).toLocaleDateString()}</div>
          </div>
        </div>

        {/* Customer Snapshot Box */}
        <div style={{ background: '#0f172a', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
            Customer Snapshot Information (Preserved at Creation)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>
                {challan.customerSnapshot.name}
              </div>
              <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
                <Building size={14} /> {challan.customerSnapshot.businessName}
              </div>
              <div style={{ color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Type: {challan.customerSnapshot.customerType} | GST: {challan.customerSnapshot.gstNumber || 'N/A'}
              </div>
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)' }}>Contact: {challan.customerSnapshot.mobile} | {challan.customerSnapshot.email}</div>
              <div style={{ color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                <strong>Dispatch Address:</strong> {challan.customerSnapshot.address}
              </div>
            </div>
          </div>
        </div>

        {/* Product Items Table */}
        <div className="table-container" style={{ marginBottom: '1.5rem' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product Snapshot (Name & SKU)</th>
                <th>Category</th>
                <th>Dispatch Quantity</th>
                <th>Snapshot Unit Price</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {challan.items?.map((item, idx) => {
                const snap = item.productSnapshot || (item.product as any);
                return (
                  <tr key={item.id || idx}>
                    <td>{idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{snap?.name || item.product?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary)' }}>SKU: {snap?.sku || item.product?.sku}</div>
                    </td>
                    <td>{snap?.category || item.product?.category}</td>
                    <td style={{ fontWeight: 700 }}>{item.quantity} units</td>
                    <td>₹{Number(item.unitPrice).toFixed(2)}</td>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{Number(item.lineTotal).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <div>Status: <strong style={{ color: '#fff' }}>{challan.status}</strong></div>
            {challan.confirmedAt && (
              <div>Confirmed Date: <strong style={{ color: 'var(--status-success)' }}>{new Date(challan.confirmedAt).toLocaleString()}</strong></div>
            )}
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total Line Items Qty: <strong>{challan.totalQuantity} units</strong></div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
              Challan Amount: <span style={{ color: 'var(--accent-primary)' }}>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

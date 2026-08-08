import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCustomersApi } from '../api/customer.api';
import { getProductsApi } from '../api/product.api';
import { getChallansApi } from '../api/challan.api';
import { Users, Package, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalProducts: 0,
    lowStockCount: 0,
    draftChallans: 0,
    confirmedChallans: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [custRes, prodRes, lowStockRes, draftRes, confRes] = await Promise.all([
          getCustomersApi({ limit: 1 }),
          getProductsApi({ limit: 1 }),
          getProductsApi({ lowStock: true }),
          getChallansApi({ status: 'DRAFT', limit: 1 }),
          getChallansApi({ status: 'CONFIRMED', limit: 1 }),
        ]);

        setStats({
          totalCustomers: custRes.data?.meta?.total || 0,
          totalProducts: prodRes.data?.meta?.total || 0,
          lowStockCount: lowStockRes.data?.products?.length || 0,
          draftChallans: draftRes.data?.meta?.total || 0,
          confirmedChallans: confRes.data?.meta?.total || 0,
        });
      } catch (err) {
        console.error('Error fetching dashboard stats', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Welcome back, {user?.name}</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Role: <span className="badge badge-role">{user?.role}</span> — Operations Overview & Key Metrics
        </p>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading dashboard statistics...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
          {/* Stat Card 1: Total Customers */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', background: 'rgba(99, 102, 241, 0.15)', borderRadius: 'var(--radius-md)', color: 'var(--accent-primary)' }}>
              <Users size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Customers</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.totalCustomers}</div>
              <Link to="/customers" style={{ fontSize: '0.75rem', color: 'var(--accent-primary)' }}>View CRM Catalog &rarr;</Link>
            </div>
          </div>

          {/* Stat Card 2: Total Products */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', background: 'rgba(6, 182, 212, 0.15)', borderRadius: 'var(--radius-md)', color: 'var(--accent-secondary)' }}>
              <Package size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Products in Catalog</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.totalProducts}</div>
              <Link to="/products" style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>View Inventory &rarr;</Link>
            </div>
          </div>

          {/* Stat Card 3: Low Stock Alerts */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem', border: stats.lowStockCount > 0 ? '1px solid rgba(245, 158, 11, 0.5)' : undefined }}>
            <div style={{ padding: '0.85rem', background: 'rgba(245, 158, 11, 0.15)', borderRadius: 'var(--radius-md)', color: 'var(--status-warning)' }}>
              <AlertTriangle size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Low Stock Alerts</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: stats.lowStockCount > 0 ? 'var(--status-warning)' : 'var(--text-primary)' }}>
                {stats.lowStockCount}
              </div>
              <Link to="/products?lowStock=true" style={{ fontSize: '0.75rem', color: 'var(--status-warning)' }}>Restock Needed &rarr;</Link>
            </div>
          </div>

          {/* Stat Card 4: Confirmed Challans */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', background: 'rgba(16, 185, 129, 0.15)', borderRadius: 'var(--radius-md)', color: 'var(--status-success)' }}>
              <CheckCircle2 size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Confirmed Challans</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.confirmedChallans}</div>
              <Link to="/challans?status=CONFIRMED" style={{ fontSize: '0.75rem', color: 'var(--status-success)' }}>View Completed &rarr;</Link>
            </div>
          </div>
        </div>
      )}

      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={18} color="var(--accent-primary)" /> Operational Flow & Quick Guide
        </h3>
        <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li><strong>CRM Management:</strong> Sales & Admin teams can create customer records and append dated follow-up notes.</li>
          <li><strong>Inventory Control:</strong> Warehouse & Admin teams manage products and log manual Stock IN/OUT adjustments.</li>
          <li><strong>Sales Challan Dispatch:</strong> Create draft sales challans, select products, and click <em>Confirm Challan</em> to trigger automatic stock deduction with strict zero-negative stock enforcement.</li>
        </ul>
      </div>
    </div>
  );
};

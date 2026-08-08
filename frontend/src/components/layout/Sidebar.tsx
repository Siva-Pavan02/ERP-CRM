import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Package, FileText, PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { hasRole } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { label: 'Customers CRM', path: '/customers', icon: Users, roles: ['ADMIN', 'SALES', 'ACCOUNTS'] },
    { label: 'Products & Inventory', path: '/products', icon: Package, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { label: 'Sales Challans', path: '/challans', icon: FileText, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
  ];

  return (
    <aside style={{ width: '240px', background: '#1e293b', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', padding: '1.25rem 0.75rem', gap: '0.5rem', minHeight: 'calc(100vh - 64px)' }}>
      <div style={{ padding: '0 0.75rem 0.75rem 0.75rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        Main Navigation
      </div>

      {navItems.map((item) => {
        if (!hasRole(item.roles as any)) return null;
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.85rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.9rem',
              fontWeight: 500,
              color: isActive ? '#ffffff' : 'var(--text-secondary)',
              backgroundColor: isActive ? 'var(--accent-primary)' : 'transparent',
              transition: 'all 0.15s ease',
              textDecoration: 'none',
            })}
          >
            <Icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}

      {hasRole(['ADMIN', 'SALES']) && (
        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
          <NavLink
            to="/challans/new"
            className="btn btn-primary"
            style={{ width: '100%', textDecoration: 'none', gap: '0.5rem' }}
          >
            <PlusCircle size={18} />
            <span>New Challan</span>
          </NavLink>
        </div>
      )}
    </aside>
  );
};

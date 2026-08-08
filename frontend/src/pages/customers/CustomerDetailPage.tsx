import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Customer } from '../../types';
import { getCustomerByIdApi, addCustomerNoteApi, updateCustomerApi } from '../../api/customer.api';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Building, Phone, Mail, MapPin, Calendar, Clock, Plus, Edit2 } from 'lucide-react';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { hasRole } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Note form state
  const [noteContent, setNoteContent] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);

  // Edit customer state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<any>({});

  const fetchCustomerDetail = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await getCustomerByIdApi(id);
      if (res.success && res.data) {
        setCustomer(res.data);
        setEditFormData({
          name: res.data.name,
          mobile: res.data.mobile,
          email: res.data.email,
          businessName: res.data.businessName,
          gstNumber: res.data.gstNumber || '',
          customerType: res.data.customerType,
          address: res.data.address,
          status: res.data.status,
          notes: res.data.notes || '',
        });
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to fetch customer profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerDetail();
  }, [id]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !noteContent.trim()) return;
    setIsSubmittingNote(true);
    try {
      const res = await addCustomerNoteApi(id, noteContent);
      if (res.success) {
        setNoteContent('');
        fetchCustomerDetail();
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to add follow-up note');
    } finally {
      setIsSubmittingNote(false);
    }
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      const res = await updateCustomerApi(id, editFormData);
      if (res.success) {
        setIsEditModalOpen(false);
        fetchCustomerDetail();
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to update customer profile');
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading customer profile...</div>;
  }

  if (error || !customer) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="alert-error">{error || 'Customer profile not found'}</div>
        <Link to="/customers" className="btn btn-secondary btn-sm"><ArrowLeft size={16} /> Back to Directory</Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/customers" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
          <ArrowLeft size={16} /> Back to Customer CRM
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {customer.name}
              <span className={`badge badge-${customer.status.toLowerCase()}`}>{customer.status}</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
              <Building size={14} /> {customer.businessName} &bull; Type: <strong style={{ color: '#fff' }}>{customer.customerType}</strong>
            </p>
          </div>

          {hasRole(['ADMIN', 'SALES']) && (
            <button onClick={() => setIsEditModalOpen(true)} className="btn btn-secondary">
              <Edit2 size={16} /> Edit Customer
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Left Column: Customer Profile Details */}
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
            Contact & Business Specs
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
            <div>
              <span className="label">Mobile Phone</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                <Phone size={14} color="var(--accent-primary)" /> {customer.mobile}
              </div>
            </div>

            <div>
              <span className="label">Email Address</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                <Mail size={14} color="var(--accent-primary)" /> {customer.email}
              </div>
            </div>

            <div>
              <span className="label">GST Number</span>
              <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                {customer.gstNumber || 'N/A (Unregistered / Retail)'}
              </div>
            </div>

            <div>
              <span className="label">Account Created</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <Calendar size={14} /> {new Date(customer.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          <div>
            <span className="label">Registered Address</span>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: 'var(--text-primary)', background: '#0f172a', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <MapPin size={16} color="var(--accent-secondary)" style={{ marginTop: '0.2rem', flexShrink: 0 }} />
              {customer.address}
            </div>
          </div>

          {customer.notes && (
            <div>
              <span className="label">General Account Notes</span>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                {customer.notes}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Follow-up Timeline & Add Note Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Add Note Form */}
          {hasRole(['ADMIN', 'SALES']) && (
            <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Log Follow-up Interaction</h3>
              <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <textarea
                  className="textarea-field"
                  rows={3}
                  placeholder="Record customer discussion notes, promised order dates, or follow-up status..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={isSubmittingNote}>
                  <Plus size={14} /> {isSubmittingNote ? 'Saving...' : 'Add Note'}
                </button>
              </form>
            </div>
          )}

          {/* Timeline */}
          <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', flex: 1 }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={16} color="var(--accent-primary)" /> Follow-up Timeline History
            </h3>

            {!customer.followUpNotes || customer.followUpNotes.length === 0 ? (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', padding: '1rem 0' }}>
                No follow-up notes recorded yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {customer.followUpNotes.map((n) => (
                  <div key={n.id} style={{ background: '#0f172a', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
                        {n.createdBy.name} ({n.createdBy.role})
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                      {n.note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', padding: '1.75rem', borderRadius: 'var(--radius-lg)' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Edit Customer Profile</h2>
            <form onSubmit={handleUpdateCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Name</label>
                  <input className="input-field" value={editFormData.name} onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })} required />
                </div>
                <div>
                  <label className="label">Business Name</label>
                  <input className="input-field" value={editFormData.businessName} onChange={(e) => setEditFormData({ ...editFormData, businessName: e.target.value })} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Mobile</label>
                  <input className="input-field" value={editFormData.mobile} onChange={(e) => setEditFormData({ ...editFormData, mobile: e.target.value })} required />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input-field" value={editFormData.email} onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Customer Type</label>
                  <select className="select-field" value={editFormData.customerType} onChange={(e) => setEditFormData({ ...editFormData, customerType: e.target.value })}>
                    <option value="RETAIL">RETAIL</option>
                    <option value="WHOLESALE">WHOLESALE</option>
                    <option value="DISTRIBUTOR">DISTRIBUTOR</option>
                  </select>
                </div>
                <div>
                  <label className="label">Status</label>
                  <select className="select-field" value={editFormData.status} onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}>
                    <option value="LEAD">LEAD</option>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Address</label>
                <textarea className="textarea-field" rows={2} value={editFormData.address} onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })} required />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

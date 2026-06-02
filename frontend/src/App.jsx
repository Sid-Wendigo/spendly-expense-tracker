// ==========================================================================
// 1. IMPORTS & DEPENDENCIES
// ==========================================================================
import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Moon, Sun, Wallet, Plus, X, Edit2 } from 'lucide-react';
import './App.css';

// ==========================================================================
// 2. CONFIGURATION & HELPERS
// ==========================================================================
const API_URL = 'http://localhost:3000/api';

const CATEGORY_COLORS = {
  'Food': '#ef4444', 
  'Transport': '#f59e0b', 
  'Shopping': '#3b82f6', 
  'Bills': '#8b5cf6', 
  'Entertainment': '#ec4899', 
  'Other': '#64748b'
};

const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount || 0);
};

const formatCompactINR = (amount) => {
  return '₹' + new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(amount || 0);
};

// ==========================================================================
// 3. MAIN COMPONENT
// ==========================================================================
function App() {
  const [theme, setTheme] = useState('light');
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ totalSpent: 0, breakdown: [] });
  const [isModalOpen, setIsModalOpen] = useState(false); 
  
  // --- NEW: User Profile State ---
  const [userName, setUserName] = useState('Sidharth');
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('Sidharth');
  
  const getTodayDate = () => new Date().toISOString().split('T')[0];
  
  const [formData, setFormData] = useState({
    title: '', amount: '', category: 'Food', date: getTodayDate(), note: ''
  });
  
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({ category: 'All', startDate: '', endDate: '', search: '' });

  const totalTransactions = expenses.length;
  const highestExpense = expenses.length > 0 ? Math.max(...expenses.map(e => e.amount)) : 0;
  const averageExpense = totalTransactions > 0 ? (summary.totalSpent / totalTransactions) : 0;

  // ==========================================================================
  // 4. SIDE EFFECTS & DATA FETCHING
  // ==========================================================================
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const fetchExpenses = async () => {
    const params = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_URL}/expenses?${params}`);
    setExpenses(await res.json());
  };

  const fetchSummary = async () => {
    const params = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_URL}/summary?${params}`);
    setSummary(await res.json());
  };

  useEffect(() => {
    const params = new URLSearchParams(filters).toString();

    fetch(`${API_URL}/expenses?${params}`)
      .then((res) => res.json())
      .then(setExpenses)
      .catch((err) => console.error(err));

    fetch(`${API_URL}/summary?${params}`)
      .then((res) => res.json())
      .then(setSummary)
      .catch((err) => console.error(err));
  }, [filters]);

  // ==========================================================================
  // 5. EVENT HANDLERS
  // ==========================================================================
  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  // --- NEW: Handle Name Update ---
  const handleNameSubmit = (e) => {
    e?.preventDefault();
    if (tempName.trim()) {
      setUserName(tempName.trim());
    } else {
      setTempName(userName); // Revert if they try to save an empty name
    }
    setIsEditingName(false);
  };

  const handleOpenNew = () => {
    setEditingId(null);
    setFormData({ title: '', amount: '', category: 'Food', date: getTodayDate(), note: '' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingId ? `${API_URL}/expenses/${editingId}` : `${API_URL}/expenses`;
    await fetch(url, {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    setIsModalOpen(false); 
    setFormData({ title: '', amount: '', category: 'Food', date: getTodayDate(), note: '' });
    setEditingId(null);
    fetchExpenses();
    fetchSummary();
  };

  const deleteExpense = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    await fetch(`${API_URL}/expenses/${id}`, { method: 'DELETE' });
    fetchExpenses();
    fetchSummary();
  };

  // ==========================================================================
  // 6. RENDER (JSX)
  // ==========================================================================
  return (
    <div className="app-wrapper">
      <nav className="top-nav">
        <div className="brand"><Wallet size={28} /> Spendly</div>
        <div className="nav-actions">
          <button className="add-btn" onClick={handleOpenNew}>
            <Plus size={18} /> New Transaction
          </button>
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          
          {/* USER PROFILE - NOW EDITABLE */}
          <div className="user-profile">
            {/* Avatar automatically grabs the first letter of whatever the name is */}
            <div className="avatar">{userName.charAt(0).toUpperCase() || 'U'}</div>
            
            {isEditingName ? (
              <form onSubmit={handleNameSubmit} style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                <input 
                  type="text" 
                  value={tempName} 
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={handleNameSubmit} // Saves when you click outside the box
                  autoFocus
                  style={{ 
                    padding: '0.3rem 0.5rem', 
                    width: '110px', 
                    fontSize: '0.9rem',
                    margin: 0
                  }} 
                />
              </form>
            ) : (
              <div 
                onClick={() => { setIsEditingName(true); setTempName(userName); }}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                title="Click to edit name"
              >
                <span>{userName}</span>
                <Edit2 size={14} style={{ color: 'var(--text-muted)' }} />
              </div>
            )}
          </div>
          
        </div>
      </nav>

      <div className="app-container">
        
        <div className="sidebar">
          <div className="panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h2 style={{textAlign: 'center'}}>Analytics Summary</h2>
            <div className="total-spent">{formatINR(summary.totalSpent)}</div>
            
            {summary.breakdown.length > 0 ? (
              <div className="chart-container" style={{ flex: 1, minHeight: '280px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 20, right: 40, bottom: 20, left: 40 }}>
                    <Pie 
                      data={summary.breakdown} 
                      dataKey="total" 
                      nameKey="category" 
                      cx="50%" cy="50%" 
                      innerRadius={65} 
                      outerRadius={90} 
                      stroke="none" 
                      paddingAngle={5}
                      labelLine={{ length: 15, length2: 10 }}
                      label={({ value }) => formatCompactINR(value)} 
                    >
                      {summary.breakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category] || CATEGORY_COLORS['Other']} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatINR(value)} contentStyle={{ borderRadius: '8px', backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }} />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
               <p style={{textAlign: 'center', color: 'var(--text-muted)', flex: 1}}>No data to visualize for this period.</p>
            )}

            <div style={{ 
              display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', 
              borderTop: '1px solid var(--border)', paddingTop: '1.25rem', marginTop: '1rem',
              textAlign: 'center' 
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Txns</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{totalTransactions}</strong>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Average</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{formatCompactINR(averageExpense)}</strong>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Highest</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{formatCompactINR(highestExpense)}</strong>
              </div>
            </div>

          </div>
        </div>

        <div className="main-content">
          <div className="panel" style={{background: 'transparent', border: 'none', boxShadow: 'none', padding: 0}}>
            <h2>Transaction History</h2>
            
            <div className="filters">
              <input type="text" name="search" placeholder="Search..." value={filters.search} onChange={e => setFilters({...filters, search: e.target.value})} />
              <select name="category" value={filters.category} onChange={e => setFilters({...filters, category: e.target.value})}>
                <option value="All">All Categories</option>
                {Object.keys(CATEGORY_COLORS).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>From</span>
                <input type="date" name="startDate" value={filters.startDate} onChange={e => setFilters({...filters, startDate: e.target.value})} style={{ width: '100%', minWidth: '110px' }} />
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>To</span>
                <input type="date" name="endDate" value={filters.endDate} onChange={e => setFilters({...filters, endDate: e.target.value})} style={{ width: '100%', minWidth: '110px' }} />
              </div>
            </div>

            <div className="expense-list">
              {expenses.length === 0 ? (
                <div className="empty-state">No transactions found for these filters.</div>
              ) : (
                expenses.map(exp => (
                  <div key={exp.id} className="expense-item">
                    <div className="expense-info">
                      <h3>{exp.title}</h3>
                      <div className="expense-meta">
                        {new Date(exp.date).toLocaleDateString()} • {exp.category} 
                        {exp.note && <span> • <em>{exp.note}</em></span>}
                      </div>
                    </div>
                    <div>
                      <div className="expense-amount">{formatINR(exp.amount)}</div>
                      <div className="actions">
                        <button className="edit-btn" onClick={() => { 
                          setFormData({...exp}); 
                          setEditingId(exp.id); 
                          setIsModalOpen(true); 
                        }}>Edit</button>
                        <button className="danger" onClick={() => deleteExpense(exp.id)}>Delete</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Transaction' : 'New Transaction'}</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)} title="Close">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input type="text" name="title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required autoFocus />
              </div>
              <div className="form-group">
                <label>Amount (₹)</label>
                <input type="number" step="0.01" name="amount" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required min="0" />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select name="category" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                  {Object.keys(CATEGORY_COLORS).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input type="date" name="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Note (Optional)</label>
                <textarea name="note" value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} rows="2" />
              </div>
              <button type="submit">{editingId ? 'Update Transaction' : 'Save Transaction'}</button>
              {editingId && <button type="button" className="secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
import React, { useState } from 'react';
import { 
  User, Bell, List, Plus, Trash2, X, Wrench, Users 
} from 'lucide-react';

const Settings = ({ categories, setCategories }) => {
  // --- EXISTING STATES ---
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  
  // --- NEW: USER MODAL STATES ---
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  
  // Form State for Users
  const initialUserForm = { name: '', subtext: '', email: '', role: 'Staff', status: 'Active' };
  const [userForm, setUserForm] = useState(initialUserForm);
  const [selectedUserId, setSelectedUserId] = useState(null); // To track which user is being edited

  // Mock Admin Profile
  const [adminProfile, setAdminProfile] = useState({
    name: 'Admin User',
    email: 'admin@jbambrell.com',
    role: 'Super Admin'
  });

  // Mock Users Data
  const [users, setUsers] = useState([
    { id: 1, name: 'Admin001', subtext: 'John Jemariell', email: 'john@jemariell.com', lastLogin: '2024-01-15', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Admin002', subtext: 'Sarah Jemariell', email: 'sarah@jemariell.com', lastLogin: '2024-01-14', role: 'Manager', status: 'Active' },
    { id: 3, name: 'Mike Wilson', subtext: 'Mike Wilson', email: 'mike@jemariell.com', lastLogin: '2024-01-13', role: 'Staff', status: 'Active' },
    { id: 4, name: 'Lisa Chen', subtext: 'Lisa Chen', email: 'lisa@jemariell.com', lastLogin: '2024-01-10', role: 'Staff', status: 'Inactive' },
  ]);

  // --- HANDLERS: CATEGORIES ---
  const handleAddCategory = () => {
    if (!newCategory) return alert("Category name cannot be empty");
    const newId = categories.length > 0 ? Math.max(...categories.map(c => c.category_id)) + 1 : 1;
    setCategories([...categories, { category_id: newId, category_name: newCategory }]);
    setNewCategory('');
    setIsCategoryModalOpen(false);
  };

  const handleDeleteCategory = (id) => {
    if (window.confirm("Are you sure?")) setCategories(categories.filter(c => c.category_id !== id));
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setIsProfileModalOpen(false);
    alert("Profile updated successfully!");
  };

  // --- HANDLERS: USER MANAGEMENT ---
  
  // Open Add Modal
  const handleOpenAddUser = () => {
    setUserForm(initialUserForm);
    setIsAddUserModalOpen(true);
  };

  // Save New User
  const handleSaveNewUser = () => {
    if (!userForm.name || !userForm.email) return alert("Name and Email are required");
    
    const newUser = {
      id: Date.now(),
      ...userForm,
      lastLogin: 'Never',
    };
    
    setUsers([...users, newUser]);
    setIsAddUserModalOpen(false);
  };

  // Open Edit Modal
  const handleOpenEditUser = (user) => {
    setSelectedUserId(user.id);
    setUserForm({
      name: user.name,
      subtext: user.subtext,
      email: user.email,
      role: user.role,
      status: user.status
    });
    setIsEditUserModalOpen(true);
  };

  // Save Edited User
  const handleSaveEditUser = () => {
    setUsers(users.map(u => u.id === selectedUserId ? { ...u, ...userForm } : u));
    setIsEditUserModalOpen(false);
  };

  const handleArchiveUser = (id) => {
    if(window.confirm("Archive this user?")) setUsers(users.filter(u => u.id !== id));
  };

  return (
    <div>
      {/* HEADER */}
      <div className="page-header">
        <div>
          <h2>Settings</h2>
          <p>Manage system configurations and preferences</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* --- CARD 1: PROFILE --- */}
        <div className="settings-card">
          <div className="card-header"><User className="card-icon blue" size={20} /><h3>Account Settings</h3></div>
          <div className="card-body">
            <div className="profile-summary">
              <div className="large-avatar">A</div>
              <div><h4>{adminProfile.name}</h4><p>{adminProfile.email}</p><span className="badge-role">{adminProfile.role}</span></div>
            </div>
            <button className="btn-outline" onClick={() => setIsProfileModalOpen(true)}>Edit Profile</button>
          </div>
        </div>

        {/* --- CARD 2: CATEGORIES --- */}
        <div className="settings-card">
          <div className="card-header"><List className="card-icon purple" size={20} /><h3>Category Management</h3></div>
          <div className="card-body">
            <p className="helper-text">Manage product categories used in dropdowns.</p>
            <div className="category-list">
              {categories.map(c => (
                <div key={c.category_id} className="category-item">
                  <span>{c.category_name}</span>
                  <button className="icon-btn delete" onClick={() => handleDeleteCategory(c.category_id)}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            <button className="btn-dashed" onClick={() => setIsCategoryModalOpen(true)}><Plus size={16} /> Add New Category</button>
          </div>
        </div>

        {/* --- CARD 3: PREFERENCES --- */}
        <div className="settings-card">
          <div className="card-header"><Bell className="card-icon yellow" size={20} /><h3>System Preferences</h3></div>
          <div className="card-body">
            <div className="toggle-row">
              <div><strong>Low Stock Alerts</strong><p>Notify when stock reaches threshold</p></div>
              <label className="switch"><input type="checkbox" defaultChecked /><span className="slider round"></span></label>
            </div>
            <div className="toggle-row">
              <div><strong>Email Reports</strong><p>Receive weekly PDF summaries</p></div>
              <label className="switch"><input type="checkbox" /><span className="slider round"></span></label>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================== */}
      {/* USER MANAGEMENT SECTION                             */}
      {/* =================================================== */}
      <div className="user-management-section">
        <div className="um-header">
          <div className="um-title"><Users size={20}/><h3>User Management</h3></div>
          <button className="btn-black-pill" onClick={handleOpenAddUser}><User size={16} /> Add User</button>
        </div>

        <div className="user-cards-container">
          {users.map(user => (
            <div key={user.id} className="user-row-card">
              <div className="user-left-info">
                <div className="user-avatar-circle"><User size={20}/></div>
                <div>
                  <div className="user-real-name">{user.name}</div>
                  <div className="user-subtext">{user.subtext}</div>
                  <div className="user-last-login">Last login: {user.lastLogin}</div>
                </div>
              </div>
              <div className="user-right-actions">
                <span className="pill-badge role">{user.role}</span>
                <span className={`pill-badge status ${user.status.toLowerCase()}`}>{user.status}</span>
                <button className="action-btn-green" onClick={() => handleOpenEditUser(user)}>+ EDIT USER</button>
                <button className="action-btn-red" onClick={() => handleArchiveUser(user.id)}>ARCHIVE</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =================================================== */}
      {/* MODAL 1: EDIT PROFILE (EXISTING)                    */}
      {/* =================================================== */}
      {isProfileModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content large" style={{maxWidth: '700px', padding: '30px'}}>
            <div className="branded-modal-header"><h3 className="company-title">JEMARIELL GENERAL MERCHANDISING INC</h3><div className="icon-circle"><Wrench size={20} /></div></div>
            <div className="modal-actions-row"><h4 className="modal-title">EDIT ADMIN PROFILE</h4><button onClick={() => setIsProfileModalOpen(false)} className="close-btn"><X size={20}/></button></div>
            <div className="form-section-container">
              <div className="section-title-bar">Basic Information</div>
              <div className="form-group"><label>Full Name <span className="req">*</span></label><input className="styled-input" value={adminProfile.name} onChange={(e) => setAdminProfile({...adminProfile, name: e.target.value})} /></div>
              <div className="form-row">
                <div className="form-group"><label>Email Address <span className="req">*</span></label><input className="styled-input" value={adminProfile.email} onChange={(e) => setAdminProfile({...adminProfile, email: e.target.value})} /></div>
                <div className="form-group"><label>Role</label><input className="styled-input" value={adminProfile.role} disabled style={{background: '#f8fafc', color: '#94a3b8'}} /></div>
              </div>
              <div className="section-title-bar" style={{marginTop: '20px'}}>Security</div>
              <div className="form-row"><div className="form-group"><label>New Password</label><input type="password" placeholder="••••••••" className="styled-input"/></div><div className="form-group"><label>Confirm Password</label><input type="password" placeholder="••••••••" className="styled-input"/></div></div>
            </div>
            <div className="modal-footer-custom"><button className="btn-cancel" onClick={() => setIsProfileModalOpen(false)}>Cancel</button><button className="btn-save" onClick={handleUpdateProfile}>Save Changes</button></div>
          </div>
        </div>
      )}

      {/* =================================================== */}
      {/* MODAL 2: ADD CATEGORY (EXISTING)                    */}
      {/* =================================================== */}
      {isCategoryModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{maxWidth: '500px', padding: '30px'}}>
            <div className="branded-modal-header"><h3 className="company-title" style={{fontSize: '1rem'}}>JEMARIELL GENERAL MERCHANDISING</h3><div className="icon-circle" style={{padding:6}}><Wrench size={16} /></div></div>
            <div className="modal-actions-row"><h4 className="modal-title">ADD NEW CATEGORY</h4><button onClick={() => setIsCategoryModalOpen(false)} className="close-btn"><X size={18}/></button></div>
            <div className="form-section-container"><div className="section-title-bar">Category Details</div><div className="form-group"><label>Category Name <span className="req">*</span></label><input className="styled-input" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="e.g. Electrical" autoFocus /></div></div>
            <div className="modal-footer-custom"><button className="btn-cancel" onClick={() => setIsCategoryModalOpen(false)}>Cancel</button><button className="btn-save" onClick={handleAddCategory}>Add Category</button></div>
          </div>
        </div>
      )}

      {/* =================================================== */}
      {/* MODAL 3: ADD NEW USER (NEW)                         */}
      {/* =================================================== */}
      {isAddUserModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content large" style={{maxWidth: '700px', padding: '30px'}}>
            <div className="branded-modal-header">
               <h3 className="company-title">JEMARIELL GENERAL MERCHANDISING INC</h3>
               <div className="icon-circle"><Users size={20} /></div>
            </div>
            <div className="modal-actions-row">
              <h4 className="modal-title">CREATE NEW USER</h4>
              <button onClick={() => setIsAddUserModalOpen(false)} className="close-btn"><X size={20}/></button>
            </div>
            <div className="form-section-container">
              <div className="section-title-bar">User Information</div>
              
              <div className="form-row">
                 <div className="form-group">
                    <label>Username / Login ID <span className="req">*</span></label>
                    <input className="styled-input" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} placeholder="e.g. Admin003" />
                 </div>
                 <div className="form-group">
                    <label>Full Name <span className="req">*</span></label>
                    <input className="styled-input" value={userForm.subtext} onChange={e => setUserForm({...userForm, subtext: e.target.value})} placeholder="e.g. Juan Dela Cruz" />
                 </div>
              </div>

              <div className="form-group">
                 <label>Email Address <span className="req">*</span></label>
                 <input className="styled-input" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} placeholder="user@company.com" />
              </div>

              <div className="section-title-bar" style={{marginTop: '20px'}}>Role & Access</div>
              <div className="form-row">
                 <div className="form-group">
                    <label>Role</label>
                    <select className="styled-input" value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                       <option value="Admin">Admin</option>
                       <option value="Manager">Manager</option>
                       <option value="Staff">Staff</option>
                    </select>
                 </div>
                 <div className="form-group">
                    <label>Status</label>
                    <select className="styled-input" value={userForm.status} onChange={e => setUserForm({...userForm, status: e.target.value})}>
                       <option value="Active">Active</option>
                       <option value="Inactive">Inactive</option>
                    </select>
                 </div>
              </div>
            </div>
            <div className="modal-footer-custom">
               <button className="btn-cancel" onClick={() => setIsAddUserModalOpen(false)}>Cancel</button>
               <button className="btn-save" onClick={handleSaveNewUser}>Create User</button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================== */}
      {/* MODAL 4: EDIT USER (NEW)                            */}
      {/* =================================================== */}
      {isEditUserModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content large" style={{maxWidth: '700px', padding: '30px'}}>
            <div className="branded-modal-header">
               <h3 className="company-title">JEMARIELL GENERAL MERCHANDISING INC</h3>
               <div className="icon-circle"><Wrench size={20} /></div>
            </div>
            <div className="modal-actions-row">
              <h4 className="modal-title">EDIT USER DETAILS</h4>
              <button onClick={() => setIsEditUserModalOpen(false)} className="close-btn"><X size={20}/></button>
            </div>
            <div className="form-section-container">
              <div className="section-title-bar">User Information</div>
              <div className="form-row">
                 <div className="form-group">
                    <label>Username / Login ID</label>
                    <input className="styled-input" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} />
                 </div>
                 <div className="form-group">
                    <label>Full Name</label>
                    <input className="styled-input" value={userForm.subtext} onChange={e => setUserForm({...userForm, subtext: e.target.value})} />
                 </div>
              </div>
              <div className="form-group">
                 <label>Email Address</label>
                 <input className="styled-input" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} />
              </div>

              <div className="section-title-bar" style={{marginTop: '20px'}}>Role & Permissions</div>
              <div className="form-row">
                 <div className="form-group">
                    <label>Role</label>
                    <select className="styled-input" value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                       <option value="Admin">Admin</option>
                       <option value="Manager">Manager</option>
                       <option value="Staff">Staff</option>
                    </select>
                 </div>
                 <div className="form-group">
                    <label>Status</label>
                    <select className="styled-input" value={userForm.status} onChange={e => setUserForm({...userForm, status: e.target.value})}>
                       <option value="Active">Active</option>
                       <option value="Inactive">Inactive</option>
                    </select>
                 </div>
              </div>
            </div>
            <div className="modal-footer-custom">
               <button className="btn-cancel" onClick={() => setIsEditUserModalOpen(false)}>Cancel</button>
               <button className="btn-save" onClick={handleSaveEditUser}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Settings;
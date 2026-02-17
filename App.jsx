import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './Dashboard';
import Products from './Products';
import Suppliers from './Suppliers';
import Settings from './Settings';
import CustomerLanding from './CustomerLanding';
import Login from './Login'; // 1. Import the Login Component
import './App.css';
import { 
  LayoutDashboard, Package, Truck, Settings as SettingsIcon, Store 
} from 'lucide-react';

// --- SIDEBAR NAVIGATION (Admin Side) ---
const Sidebar = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="nav-links">
      <Link to="/" className={`nav-item ${isActive('/')}`}>
        <LayoutDashboard size={18} /> Dashboard
      </Link>
      <Link to="/products" className={`nav-item ${isActive('/products')}`}>
        <Package size={18} /> Products
      </Link>
      <Link to="/suppliers" className={`nav-item ${isActive('/suppliers')}`}>
        <Truck size={18} /> Suppliers
      </Link>
      <Link to="/settings" className={`nav-item ${isActive('/settings')}`}>
        <SettingsIcon size={18} /> Settings
      </Link>
    </nav>
  );
};

function App() {
  // --- 1. CATEGORIES DATA ---
  const [categories, setCategories] = useState([
    { category_id: 1, category_name: 'Hand Tools' },
    { category_id: 2, category_name: 'Construction Materials' },
    { category_id: 3, category_name: 'Safety Gear' },
    { category_id: 4, category_name: 'Power Tools' },
    { category_id: 5, category_name: 'Fasteners' },
  ]);

  // --- 2. SUPPLIER DATA ---
  const [suppliers, setSuppliers] = useState([
    { 
      supplier_id: 1, 
      company_name: 'Micsoft', 
      contact_person: 'John Doe', 
      contact_number: '123-456-7890', 
      email_address: 'sales@micsoft.com',
      brand: 'Micsoft Tools',
      address: '123 Tech Blvd',
      is_active: true
    },
    { 
      supplier_id: 2, 
      company_name: 'Power Co', 
      contact_person: 'Jane Smith', 
      contact_number: '987-654-3210', 
      email_address: 'info@powerco.com',
      brand: 'Power Drill Inc',
      address: '456 Energy Rd',
      is_active: true
    },
    { 
      supplier_id: 3, 
      company_name: 'Safety Inc', 
      contact_person: 'Bob Johnson', 
      contact_number: '555-0123-4567', 
      email_address: 'support@safetyinc.com',
      brand: 'SafeGuard',
      address: '789 Safety Ln',
      is_active: true
    },
  ]);

  // --- 3. PRODUCT DATA (With Real Default Images) ---
  const [products, setProducts] = useState([
    { 
      product_id: 101, 
      name: 'Claw Hammer', 
      category_id: 1, 
      supplier_id: 1, 
      price: 15.99, 
      stock_quantity: 120, 
      low_stock_threshold: 50, 
      initial_inventory: 150, 
      sold_qty: 30, 
      unit_of_measurement: 'pcs', 
      final_cost: 1918.80, 
      is_active: true,
      image: 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?q=80&w=400&auto=format&fit=crop'
    },
    { 
      product_id: 102, 
      name: 'Lag Bolts (Box)', 
      category_id: 5, 
      supplier_id: 1, 
      price: 8.50, 
      stock_quantity: 0, 
      low_stock_threshold: 100, 
      initial_inventory: 50, 
      sold_qty: 50, 
      unit_of_measurement: 'box', 
      final_cost: 0.00,
      is_active: true,
      image: 'https://images.unsplash.com/photo-1581147036324-c17ac41dfa6c?q=80&w=400&auto=format&fit=crop'
    },
    { 
      product_id: 103, 
      name: 'Safety Goggles', 
      category_id: 3, 
      supplier_id: 3, 
      price: 12.00, 
      stock_quantity: 25, 
      low_stock_threshold: 25, 
      initial_inventory: 45, 
      sold_qty: 20, 
      unit_of_measurement: 'pcs', 
      final_cost: 300.00,
      is_active: true,
      image: 'https://images.unsplash.com/photo-1625723044792-44de168af09d?q=80&w=400&auto=format&fit=crop'
    },
    { 
      product_id: 104, 
      name: 'Power Drill', 
      category_id: 4, 
      supplier_id: 2, 
      price: 89.99, 
      stock_quantity: 55, 
      low_stock_threshold: 25, 
      initial_inventory: 80, 
      sold_qty: 25, 
      unit_of_measurement: 'pcs', 
      final_cost: 4949.45,
      is_active: true,
      image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?q=80&w=400&auto=format&fit=crop'
    },
  ]);

  // --- 4. MOVEMENT HISTORY ---
  const [stockMovements, setStockMovements] = useState([
    { 
      movement_id: 1, 
      product_id: 102, 
      admin_id: 1, 
      movement_type: 'Deduct', 
      quantity_change: -7, 
      updated_At: 'Jan 10, 2025 11:00 AM' 
    },
    { 
      movement_id: 2, 
      product_id: 101, 
      admin_id: 1, 
      movement_type: 'Add', 
      quantity_change: 150, 
      updated_At: 'Jan 10, 2025 11:05 AM' 
    },
  ]);

  return (
    <Router>
      <Routes>
        {/* --- PUBLIC ROUTES --- */}
        <Route 
          path="/customer" 
          element={<CustomerLanding products={products} categories={categories} />} 
        />
        {/* 2. Added Login Route */}
        <Route 
          path="/login" 
          element={<Login />} 
        />

        {/* --- ADMIN ROUTES (With Sidebar & Header) --- */}
        <Route
          path="*"
          element={
            <div className="dashboard-container">
              {/* Global Admin Header */}
              <header className="main-header">
                <div className="brand">
                  <div className="logo-icon">J</div>
                  <div><h1>JEMARIELL</h1><span>General Merchandising</span></div>
                </div>
                
                <Sidebar />
                
                <div className="user-profile">
                  {/* Link to Public Customer View */}
                  <Link to="/customer" style={{textDecoration: 'none'}}>
                    <button className="btn-view-customer">
                      <Store size={16} /> Customer View
                    </button>
                  </Link>
                  <div className="user-info">
                    <div className="avatar">A</div>
                    <div>
                      <p className="user-name">Admin User</p>
                      {/* Logout redirects to Login page */}
                      <Link to="/login" className="logout-link">LOGOUT</Link>
                    </div>
                  </div>
                </div>
              </header>

              {/* Main Content Area */}
              <div className="main-content">
                <Routes>
                  <Route 
                    path="/" 
                    element={<Dashboard 
                      products={products} setProducts={setProducts} 
                      stockMovements={stockMovements} setStockMovements={setStockMovements}
                      categories={categories}
                      suppliers={suppliers}
                    />} 
                  />
                  <Route 
                    path="/products" 
                    element={<Products 
                      products={products} setProducts={setProducts} 
                      categories={categories} 
                      suppliers={suppliers} 
                    />} 
                  />
                  <Route 
                    path="/suppliers" 
                    element={<Suppliers 
                      suppliers={suppliers} setSuppliers={setSuppliers} 
                      products={products} setProducts={setProducts}
                      categories={categories}
                    />} 
                  />
                  <Route 
                    path="/settings" 
                    element={<Settings 
                      categories={categories} 
                      setCategories={setCategories} 
                    />} 
                  />
                </Routes>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
import React, { useState, useEffect } from 'react';
import { 
  Package, TrendingUp, AlertTriangle, AlertCircle, 
  Calendar, Edit2, X, ChevronLeft, ChevronRight, FileText, Download, Filter 
} from 'lucide-react';

const Dashboard = ({ products, setProducts, stockMovements, setStockMovements, categories, suppliers }) => {
  // --- 1. PAGINATION SETTINGS ---
  const ITEMS_PER_PAGE = 5;
  const MOVEMENTS_PER_PAGE = 5;

  // --- 2. STATES ---
  const [filters, setFilters] = useState({ category_id: 'All', status: 'All' });
  
  // Report Filter State
  const [reportFilters, setReportFilters] = useState({ 
    dateRange: 'All', 
    category: 'All', 
    product: 'All' 
  });

  // Pagination States
  const [invPage, setInvPage] = useState(1); // Inventory Page
  const [movPage, setMovPage] = useState(1); // Movements Page

  // Modal States
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false); // Report Modal State
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustForm, setAdjustForm] = useState({ type: 'Add', qty: '', reason: '' });

  // --- 3. HELPER: LOOKUP FUNCTIONS ---
  const getCategoryName = (id) => categories.find(c => c.category_id === id)?.category_name || 'Unknown';

  // --- 4. FILTERING & PAGINATION LOGIC (DASHBOARD MAIN) ---
  const filteredProducts = products.filter(p => {
    let status = 'In Stock';
    if (p.stock_quantity === 0) status = 'Out of Stock';
    else if (p.stock_quantity <= p.low_stock_threshold) status = 'Low Stock';

    const matchCat = filters.category_id === 'All' || p.category_id === parseInt(filters.category_id);
    const matchStat = filters.status === 'All' || status === filters.status;
    
    // Attach status for rendering
    p.derivedStatus = status; 
    
    return matchCat && matchStat;
  });

  // Auto-reset to Page 1 when filters change
  useEffect(() => {
    setInvPage(1);
  }, [filters]);

  // Pagination Slicing (Inventory)
  const totalInvPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (invPage - 1) * ITEMS_PER_PAGE,
    invPage * ITEMS_PER_PAGE
  );

  // Pagination Slicing (Movements)
  const totalMovPages = Math.ceil(stockMovements.length / MOVEMENTS_PER_PAGE);
  const paginatedMovements = stockMovements.slice(
    (movPage - 1) * MOVEMENTS_PER_PAGE,
    movPage * MOVEMENTS_PER_PAGE
  );

  // Aggregates
  const totalValue = products.reduce((acc, p) => acc + (p.stock_quantity * p.price), 0);
  const lowStockCount = products.filter(p => p.stock_quantity <= p.low_stock_threshold && p.stock_quantity > 0).length;
  const outOfStockCount = products.filter(p => p.stock_quantity === 0).length;
  const stockAlerts = products.filter(p => p.stock_quantity <= p.low_stock_threshold);

  // --- 5. NEW: REPORT LOGIC (FUNCTIONAL) ---
  
  // A. Create a separate filtered list just for the report
  const filteredReportProducts = products.filter(p => {
    // Filter by Category
    const matchCat = reportFilters.category === 'All' || p.category_id === parseInt(reportFilters.category);
    // Filter by Product
    const matchProd = reportFilters.product === 'All' || p.product_id === parseInt(reportFilters.product);
    
    return matchCat && matchProd;
  });

  // B. Calculate Totals based on the *Filtered* list
  const reportData = {
    totalRevenue: filteredReportProducts.reduce((acc, p) => acc + (p.sold_qty * p.price), 0),
    totalUnitsSold: filteredReportProducts.reduce((acc, p) => acc + p.sold_qty, 0),
    totalProfit: filteredReportProducts.reduce((acc, p) => acc + (p.sold_qty * (p.price * 0.3)), 0), 
    inventoryValue: filteredReportProducts.reduce((acc, p) => acc + (p.stock_quantity * p.price), 0)
  };

  // C. Calculate Category Breakdown based on the *Filtered* list
  const reportCategorySales = categories.map(cat => {
    const catProducts = filteredReportProducts.filter(p => p.category_id === cat.category_id);
    const totalSales = catProducts.reduce((acc, p) => acc + (p.sold_qty * p.price), 0);
    return { name: cat.category_name, total: totalSales };
  }).filter(c => c.total > 0);

  // --- 6. HANDLERS ---
  const openAdjustModal = (product) => {
    setSelectedProduct(product);
    setAdjustForm({ type: 'Add', qty: '', reason: '' });
    setIsAdjustOpen(true);
  };

  const handleConfirmAdjust = () => {
    if (!adjustForm.qty || parseInt(adjustForm.qty) <= 0) return alert("Enter valid quantity");
    
    const qty = parseInt(adjustForm.qty);
    const isAdd = adjustForm.type === 'Add';
    
    const updatedProducts = products.map(p => {
      if (p.product_id === selectedProduct.product_id) {
        const newStock = isAdd ? p.stock_quantity + qty : Math.max(0, p.stock_quantity - qty);
        const newFinalCost = newStock * p.price;
        return { ...p, stock_quantity: newStock, final_cost: newFinalCost };
      }
      return p;
    });
    setProducts(updatedProducts);

    const newMovement = {
      movement_id: Date.now(),
      product_id: selectedProduct.product_id,
      admin_id: 1,
      movement_type: isAdd ? 'Add' : 'Deduct',
      quantity_change: isAdd ? qty : -qty,
      updated_At: new Date().toLocaleString()
    };
    setStockMovements([newMovement, ...stockMovements]);
    setIsAdjustOpen(false);
  };

  return (
    <div>
      {/* --- DASHBOARD FILTERS --- */}
      <div className="filter-bar-wrapper">
         <div className="section-header-filters">
            <select 
              className="filter-dropdown" 
              value={filters.category_id} 
              onChange={(e) => setFilters({...filters, category_id: e.target.value})}
            >
              <option value="All">All Categories</option>
              {categories.map(c => (
                <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
              ))}
            </select>

            <select 
              className="filter-dropdown"
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
            >
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>

            <button 
              onClick={() => setIsReportOpen(true)}
              className="page-btn" 
              style={{ marginLeft: 'auto', fontWeight: 600, gap: 8, padding: '8px 16px', width: 'auto' }}
            >
              <FileText size={16} /> Reports
            </button>
         </div>
      </div>

      {/* --- ALERTS --- */}
      {stockAlerts.length > 0 && (
        <div className="alert-container">
          <div className="alert-title"><AlertCircle size={20} /> Stock Alerts ({stockAlerts.length})</div>
          <div className="alert-list">
            {stockAlerts.map(item => (
              <div key={item.product_id} className="alert-row">
                <div>
                  <div style={{fontWeight: 700, fontSize: '0.9rem'}}>{item.name}</div>
                  <div style={{fontSize: '0.8rem', color: '#64748b'}}>
                    Current: {item.stock_quantity} | Reorder at: {item.low_stock_threshold}
                  </div>
                </div>
                <span className={`status-pill ${
                    item.stock_quantity === 0 ? 'out-of-stock' : 'low-stock'
                }`}>
                  {item.stock_quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- STATS CARDS --- */}
      <section className="stats-grid">
         <div className="stat-card">
           <div className="stat-icon blue"><Package /></div>
           <div><p style={{margin:0,color:'#64748b',fontSize:'0.85rem'}}>Total Products</p><h3>{products.length}</h3></div>
         </div>
         <div className="stat-card">
           <div className="stat-icon green"><TrendingUp /></div>
           <div><p style={{margin:0,color:'#64748b',fontSize:'0.85rem'}}>Total Value</p><h3>₱{totalValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3></div>
         </div>
         <div className="stat-card">
           <div className="stat-icon yellow"><AlertTriangle /></div>
           <div><p style={{margin:0,color:'#64748b',fontSize:'0.85rem'}}>Low Stock</p><h3>{lowStockCount}</h3></div>
         </div>
         <div className="stat-card">
           <div className="stat-icon red"><AlertCircle /></div>
           <div><p style={{margin:0,color:'#64748b',fontSize:'0.85rem'}}>Out of Stock</p><h3>{outOfStockCount}</h3></div>
         </div>
      </section>

      {/* --- PRODUCT TABLE (PAGINATED) --- */}
      <div className="table-card" style={{marginBottom: '2rem'}}>
        <table>
          <thead>
            <tr>
              <th>PRODUCT ID</th>
              <th>PRODUCT NAME</th>
              <th>CATEGORY</th>
              <th>UNIT PRICE</th>
              <th>INITIAL INVENTORY</th>
              <th>UNIT</th>
              <th>SOLD QTY</th>
              <th>FINAL INVENTORY</th>
              <th>FINAL COST</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.map(p => (
              <tr key={p.product_id}>
                <td style={{color: '#64748b', fontSize:'0.85rem'}}>{p.product_id}</td>
                <td><strong>{p.name}</strong></td>
                <td style={{color: '#64748b'}}>{getCategoryName(p.category_id)}</td>
                <td>₱{p.price.toFixed(2)}</td>
                <td>{p.initial_inventory}</td>
                <td style={{color: '#64748b'}}>{p.unit_of_measurement}</td>
                <td>{p.sold_qty}</td>
                <td style={{fontWeight: 600}}>{p.stock_quantity}</td>
                <td><strong>₱{p.final_cost.toFixed(2)}</strong></td>
                <td>
                  <span className={`status-pill ${p.derivedStatus.toLowerCase().replace(/\s/g, '-')}`}>
                    {p.derivedStatus}
                  </span>
                </td>
                <td>
                   <button className="btn-adjust" onClick={() => openAdjustModal(p)}>Adjust</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* INVENTORY PAGINATION CONTROLS */}
        <div className="pagination-container">
          <span className="page-info">Page {invPage} of {totalInvPages || 1}</span>
          <div className="pagination-controls">
            <button 
              className="page-btn" 
              disabled={invPage === 1} 
              onClick={() => setInvPage(p => p - 1)}
            >
              <ChevronLeft size={16}/>
            </button>
            <button 
              className="page-btn" 
              disabled={invPage === totalInvPages || totalInvPages === 0} 
              onClick={() => setInvPage(p => p + 1)}
            >
              <ChevronRight size={16}/>
            </button>
          </div>
        </div>
      </div>

      {/* --- MOVEMENTS TABLE (PAGINATED) --- */}
      <div className="table-card">
         <div style={{padding:'15px 20px', borderBottom:'1px solid #e2e8f0', fontWeight:600}}>
           Recent Stock Movements
         </div>
        <table>
          <thead>
            <tr><th>Movement ID</th><th>Product</th><th>Type</th><th>Quantity</th><th>Date</th></tr>
          </thead>
          <tbody>
            {paginatedMovements.map(m => {
               const prodName = products.find(p => p.product_id === m.product_id)?.name || 'Unknown';
               return (
                  <tr key={m.movement_id}>
                    <td style={{color: '#64748b', fontSize:'0.8rem'}}>{m.movement_id}</td>
                    <td>{prodName}</td>
                    <td><span className={`badge-type ${m.movement_type.toLowerCase()}`}>{m.movement_type}</span></td>
                    <td className={m.quantity_change > 0 ? 'text-green' : 'text-red'}>
                      {m.quantity_change > 0 ? `+${m.quantity_change}` : m.quantity_change}
                    </td>
                    <td style={{color:'#64748b'}}>{m.updated_At}</td>
                  </tr>
               );
            })}
          </tbody>
        </table>

        {/* MOVEMENTS PAGINATION CONTROLS */}
        <div className="pagination-container">
          <span className="page-info">Page {movPage} of {totalMovPages || 1}</span>
          <div className="pagination-controls">
            <button 
              className="page-btn" 
              disabled={movPage === 1} 
              onClick={() => setMovPage(p => p - 1)}
            >
              <ChevronLeft size={16}/>
            </button>
            <button 
              className="page-btn" 
              disabled={movPage === totalMovPages || totalMovPages === 0} 
              onClick={() => setMovPage(p => p + 1)}
            >
              <ChevronRight size={16}/>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================= */}
      {/* NEW: REPORT MODAL WITH FUNCTIONAL FILTERS */}
      {/* ========================================= */}
      {isReportOpen && (
        <div className="modal-overlay">
          <div className="modal-content report-modal">
            
            {/* 1. Header Bar with FILTERS */}
            <div className="report-header-bar" style={{height: 'auto', flexWrap: 'wrap', gap: 15}}>
              <div className="report-title-group">
                 <TrendingUp className="report-title-icon" size={24} />
                 <h3 className="report-title">Stock & Sales Report</h3>
              </div>
              <div className="report-actions" style={{flexWrap: 'wrap'}}>
                 
                 {/* DATE FILTER (UI Only - Data is static) */}
                 <div className="filter-group">
                    <Calendar size={14} className="filter-icon"/>
                    <select 
                      className="report-filter-select" 
                      value={reportFilters.dateRange}
                      onChange={(e) => setReportFilters({...reportFilters, dateRange: e.target.value})}
                    >
                        <option>All Time</option>
                        <option>This Month</option>
                        <option>This Year</option>
                    </select>
                 </div>

                 {/* CATEGORY FILTER (Functional) */}
                 <div className="filter-group">
                    <Filter size={14} className="filter-icon"/>
                    <select 
                      className="report-filter-select"
                      value={reportFilters.category}
                      onChange={(e) => setReportFilters({...reportFilters, category: e.target.value})}
                    >
                        <option value="All">All Categories</option>
                        {categories.map(c => (
                          <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
                        ))}
                    </select>
                 </div>

                 {/* PRODUCT FILTER (Functional) */}
                 <div className="filter-group">
                    <Package size={14} className="filter-icon"/>
                    <select 
                      className="report-filter-select"
                      style={{maxWidth: 120}}
                      value={reportFilters.product}
                      onChange={(e) => setReportFilters({...reportFilters, product: e.target.value})}
                    >
                        <option value="All">All Items</option>
                        {products.map(p => (
                          <option key={p.product_id} value={p.product_id}>{p.name}</option>
                        ))}
                    </select>
                 </div>

                 <button className="btn-download"><Download size={16}/> PDF</button>
                 <button onClick={() => setIsReportOpen(false)} className="btn-close-report"><X size={24}/></button>
              </div>
            </div>

            {/* 2. Scrollable Body */}
            <div className="report-body">
            
              {/* SECTION A: BLUE (Summary - Uses Filtered Data) */}
              <div className="report-card">
                 <div className="report-card-header header-blue">
                    <span>SUMMARY ({reportFilters.category === 'All' ? 'ALL' : 'FILTERED'})</span>
                    <span>VALUE</span>
                 </div>
                 <div className="report-row summary-row"><span className="summary-label">Total Sales Revenue</span><span className="summary-value">₱{reportData.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</span></div>
                 <div className="report-row summary-row"><span className="summary-label">Total Units Sold</span><span className="summary-value">{reportData.totalUnitsSold} units</span></div>
                 <div className="report-row summary-row"><span className="summary-label">Total Profit (Est. 30%)</span><span className="summary-value">₱{reportData.totalProfit.toLocaleString(undefined, {minimumFractionDigits: 2})}</span></div>
                 <div className="report-row summary-row"><span className="summary-label">Inventory Value (Filtered)</span><span className="summary-value">₱{reportData.inventoryValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</span></div>
              </div>

              {/* SECTION B: GREEN (Product Performance - Filtered List) */}
              <div className="report-card">
                 <div className="report-card-header header-green">
                    <span>PRODUCT NAME</span><span>SOLD</span><span>REVENUE</span><span>STOCK</span><span>STATUS</span>
                 </div>
                 {filteredReportProducts.length > 0 ? (
                   filteredReportProducts.map(p => (
                     <div key={p.product_id} className="report-row product-grid-row">
                        <span className="product-name">{p.name}</span>
                        <span>{p.sold_qty}</span>
                        <span>₱{(p.sold_qty * p.price).toLocaleString()}</span>
                        <span>{p.stock_quantity}</span>
                        <span className={`status-pill ${p.derivedStatus ? p.derivedStatus.toLowerCase().replace(/\s/g, '-') : 'in-stock'}`} style={{width: 'fit-content', fontSize:'0.7rem'}}>
                           {p.derivedStatus || 'In Stock'}
                        </span>
                     </div>
                   ))
                 ) : (
                   <div style={{padding: 20, textAlign: 'center', color: '#64748b'}}>No products match the selected filters.</div>
                 )}
              </div>

              {/* SECTION C: PURPLE (Category Breakdown) */}
              <div className="report-card">
                 <div className="report-card-header header-purple">
                    <span>CATEGORY</span><span>TOTAL SALES</span>
                 </div>
                 {reportCategorySales.length > 0 ? reportCategorySales.map((cat, idx) => (
                   <div key={idx} className="report-row category-row">
                      <span className="cat-name">{cat.name}</span>
                      <span className="cat-val">₱{cat.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                   </div>
                 )) : <div style={{padding: 20, textAlign: 'center', color: '#64748b'}}>No sales data available.</div>}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* --- ADJUSTMENT MODAL (Existing) --- */}
      {isAdjustOpen && selectedProduct && (
        <div className="modal-overlay">
          <div className="modal-content" style={{maxWidth: '550px', padding: '0'}}>
             <div className="modal-header" style={{padding: '20px', borderBottom: '1px solid #e2e8f0', marginBottom: 0}}>
              <div><h3 style={{fontSize:'1rem', margin:0}}>Stock Adjustment - {selectedProduct.name}</h3></div>
              <button onClick={() => setIsAdjustOpen(false)} style={{background:'none', border:'none', cursor:'pointer'}}><X size={20}/></button>
            </div>
            <div style={{padding: '24px'}}>
              <div className="current-stock-box"><span style={{color:'#64748b', fontSize:'0.8rem'}}>Current Stock</span><div style={{fontSize:'1.8rem', fontWeight:'700'}}>{selectedProduct.stock_quantity}</div></div>
              <div className="form-group" style={{marginTop: '20px'}}><label>Type</label><select value={adjustForm.type} onChange={e => setAdjustForm({...adjustForm, type: e.target.value})} style={{background: '#f8fafc'}}><option value="Add">Add</option><option value="Deduct">Deduct</option></select></div>
              <div className="form-group"><label>Qty</label><input type="number" value={adjustForm.qty} onChange={e => setAdjustForm({...adjustForm, qty: e.target.value})} style={{background: '#f8fafc'}} /></div>
            </div>
            <div className="modal-footer" style={{padding:'20px', borderTop:'1px solid #eee'}}><button className="confirm-btn" onClick={handleConfirmAdjust}>Confirm</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
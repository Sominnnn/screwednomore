import React, { useState, useEffect } from 'react';
import { X, ArrowLeft } from 'lucide-react'; 

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // --- FORGOT PASSWORD STATE ---
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: Email, 2: OTP, 3: New Pass
  
  // Form Data for Reset
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  // --- SLIDESHOW LOGIC ---
  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = [
    { id: 1, image: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=2070&auto=format&fit=crop', title: 'Building Your Projects,', subtitle: 'Brick by Brick.' },
    { id: 2, image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=2070&auto=format&fit=crop', title: 'Quality Tools For', subtitle: 'Quality Results.' },
    { id: 3, image: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?q=80&w=2070&auto=format&fit=crop', title: 'Safety First,', subtitle: 'Always.' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const handleLogin = (e) => {
    e.preventDefault();
    window.location.href = '/'; 
  };

  // --- FORGOT PASSWORD HANDLERS ---
  const handleForgotClick = (e) => {
    e.preventDefault();
    setForgotStep(1); // Reset to step 1
    setResetEmail('');
    setOtp('');
    setNewPass('');
    setShowForgot(true);
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    if(!resetEmail) return alert("Please enter your email.");
    // Simulate sending email
    setForgotStep(2);
  };

  const handleStep2Submit = (e) => {
    e.preventDefault();
    if(otp !== '1234') return alert("Invalid code. (Hint: Use 1234)");
    setForgotStep(3);
  };

  const handleStep3Submit = (e) => {
    e.preventDefault();
    if(newPass !== confirmPass) return alert("Passwords do not match.");
    if(!newPass) return alert("Enter a new password.");
    
    alert("Password successfully reset! You can now log in.");
    setShowForgot(false);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        
        {/* LEFT SIDE: SLIDESHOW */}
        <div className="login-image-section">
          {slides.map((slide, index) => (
            <div key={slide.id} className={`slide-bg ${index === currentSlide ? 'active' : ''}`} style={{ backgroundImage: `url(${slide.image})` }} />
          ))}
          <div className="image-overlay"></div>
          <div className="login-brand">
            <div className="logo-icon">J</div>
            <div className="brand-text"><h1>JEMARIELL</h1><span>General Merchandising</span></div>
          </div>
          <div className="image-content-wrapper">
             {slides.map((slide, index) => (
               <div key={slide.id} className={`slide-text ${index === currentSlide ? 'active' : ''}`}>
                 <h2>{slide.title}</h2><h2>{slide.subtitle}</h2>
               </div>
             ))}
             <div className="slide-indicators">
               {slides.map((_, index) => (
                 <span key={index} className={`indicator ${index === currentSlide ? 'active' : ''}`} onClick={() => setCurrentSlide(index)}/>
               ))}
             </div>
          </div>
        </div>

        {/* RIGHT SIDE: LOGIN FORM */}
        <div className="login-form-section">
          <div className="form-wrapper">
            <h2 className="form-title">Welcome Back</h2>
            <p className="form-subtitle">Please enter your details to sign in.</p>

            <form onSubmit={handleLogin}>
              <div className="login-form-group">
                <label htmlFor="email">Email</label>
                <input type="email" id="email" className="login-input" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)}/>
              </div>

              <div className="login-form-group">
                <div className="label-row">
                  <label htmlFor="password">Password</label>
                  <button onClick={handleForgotClick} className="forgot-link" style={{background:'none', border:'none', cursor:'pointer'}}>Forgot password?</button>
                </div>
                <input type="password" id="password" className="login-input" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)}/>
              </div>

              <button type="submit" className="btn-login">Log In</button>
            </form>
          </div>
        </div>

      </div>

      {/* --- MULTI-STEP FORGOT PASSWORD MODAL --- */}
      {showForgot && (
        <div className="modal-overlay">
          <div className="modal-content forgot-modal">
            <div className="modal-header">
              <div style={{display:'flex', alignItems:'center', gap: 10}}>
                {forgotStep > 1 && (
                  <button onClick={() => setForgotStep(s => s - 1)} className="icon-btn" style={{border:'none', padding:0}}>
                    <ArrowLeft size={20} color="#334155"/>
                  </button>
                )}
                <h3 style={{margin:0, color:'#0f172a'}}>
                  {forgotStep === 1 && "Reset Password"}
                  {forgotStep === 2 && "Verification"}
                  {forgotStep === 3 && "New Password"}
                </h3>
              </div>
              <button onClick={() => setShowForgot(false)} className="close-btn"><X size={20}/></button>
            </div>

            {/* STEP 1: EMAIL */}
            {forgotStep === 1 && (
              <form onSubmit={handleStep1Submit}>
                <p style={{color:'#64748b', fontSize:'0.9rem', marginBottom:'20px'}}>
                  Enter your email address and we'll send you a code to reset your password.
                </p>
                <div className="form-group">
                  <label style={{color:'#334155'}}>Email Address</label>
                  <input type="email" className="styled-input" placeholder="name@company.com" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required autoFocus />
                </div>
                <div className="modal-footer-custom">
                  <button type="button" className="btn-cancel" onClick={() => setShowForgot(false)}>Cancel</button>
                  <button type="submit" className="btn-save" style={{background: '#ea580c'}}>Send Code</button>
                </div>
              </form>
            )}

            {/* STEP 2: VERIFICATION CODE */}
            {forgotStep === 2 && (
              <form onSubmit={handleStep2Submit}>
                <p style={{color:'#64748b', fontSize:'0.9rem', marginBottom:'20px'}}>
                  We sent a 4-digit code to <strong>{resetEmail}</strong>.
                </p>
                <div className="form-group">
                  <label style={{color:'#334155'}}>Verification Code</label>
                  <input type="text" className="styled-input" placeholder="1234" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={4} style={{textAlign:'center', letterSpacing:'4px', fontSize:'1.2rem'}} required autoFocus />
                  <p style={{fontSize:'0.75rem', color:'#94a3b8', marginTop: 8}}>Hint: The code is 1234</p>
                </div>
                <div className="modal-footer-custom">
                  <button type="submit" className="btn-save" style={{width:'100%', background: '#ea580c'}}>Verify</button>
                </div>
              </form>
            )}

            {/* STEP 3: NEW PASSWORD */}
            {forgotStep === 3 && (
              <form onSubmit={handleStep3Submit}>
                <p style={{color:'#64748b', fontSize:'0.9rem', marginBottom:'20px'}}>
                  Create a new password for your account.
                </p>
                <div className="form-group">
                  <label style={{color:'#334155'}}>New Password</label>
                  <input type="password" className="styled-input" placeholder="••••••••" value={newPass} onChange={(e) => setNewPass(e.target.value)} required autoFocus />
                </div>
                <div className="form-group">
                  <label style={{color:'#334155'}}>Confirm Password</label>
                  <input type="password" className="styled-input" placeholder="••••••••" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} required />
                </div>
                <div className="modal-footer-custom">
                  <button type="submit" className="btn-save" style={{width:'100%', background: '#ea580c'}}>Reset Password</button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default Login;
'use client';

import React, { useState, useCallback } from 'react';
import { Snowflake, Shield, Users, UserPlus, Eye, EyeOff, ChevronLeft, Delete } from 'lucide-react';
import { useAuth, UserProfile } from '@/context/AuthContext';

type Screen = 'MAIN' | 'ADMIN_PIN' | 'EMPLOYEE_LOGIN' | 'MEMBER_LOGIN' | 'REGISTER';

export default function LoginScreen() {
  const { loginAsAdmin, loginAsEmployee, loginAsCustomer, registerCustomer, getMembers } = useAuth();
  const [screen, setScreen] = useState<Screen>('MAIN');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [shake, setShake] = useState(false);

  // Employee
  const [empName, setEmpName] = useState('');
  const [empPin, setEmpPin] = useState('');
  const [showEmpPin, setShowEmpPin] = useState(false);
  const [empError, setEmpError] = useState('');

  // Member login
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [memberPhone, setMemberPhone] = useState('');
  const [memberPin, setMemberPin] = useState('');
  const [showMemberPin, setShowMemberPin] = useState(false);
  const [memberError, setMemberError] = useState('');

  // Register
  const [regForm, setRegForm] = useState({ name: '', phone: '', email: '', pin: '', pinConfirm: '' });
  const [showRegPin, setShowRegPin] = useState(false);
  const [regError, setRegError] = useState('');

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  /* ---- PIN Keypad ---- */
  const handlePinKey = useCallback((key: string) => {
    if (pin.length >= 4) return;
    const next = pin + key;
    setPin(next);
    setPinError('');
    if (next.length === 4) {
      // auto-submit
      setTimeout(() => {
        const ok = loginAsAdmin(next);
        if (!ok) {
          setPinError('รหัสผ่านไม่ถูกต้อง');
          setPin('');
          triggerShake();
        }
      }, 150);
    }
  }, [pin, loginAsAdmin]);

  const handlePinDelete = () => {
    setPin(p => p.slice(0, -1));
    setPinError('');
  };

  /* ---- Employee Login ---- */
  const handleEmployeeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) { setEmpError('กรุณากรอกชื่อ'); return; }
    if (!empPin) { setEmpError('กรุณากรอก PIN'); return; }
    const ok = loginAsEmployee(empName, empPin);
    if (!ok) {
      setEmpError('ชื่อหรือ PIN ไม่ถูกต้อง');
      triggerShake();
    }
  };

  /* ---- Member Login ---- */
  const openMemberLogin = () => {
    setMembers(getMembers().filter(m => m.role === 'CUSTOMER'));
    setScreen('MEMBER_LOGIN');
  };

  const handleMemberLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = members.find(m => m.phone === memberPhone.trim() || m.email === memberPhone.trim());
    if (!found) { setMemberError('ไม่พบบัญชีสมาชิก'); return; }
    if (found.pin !== memberPin) { setMemberError('PIN ไม่ถูกต้อง'); triggerShake(); return; }
    loginAsCustomer(found);
  };

  /* ---- Register ---- */
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regForm.pin !== regForm.pinConfirm) { setRegError('PIN ทั้งสองช่องไม่ตรงกัน'); return; }
    const result = registerCustomer({
      name: regForm.name,
      email: regForm.email,
      phone: regForm.phone,
      pin: regForm.pin,
    });
    if (!result.success) setRegError(result.message);
  };

  /* ---- UI Helpers ---- */
  const goBack = () => {
    setScreen('MAIN');
    setPin(''); setPinError('');
    setEmpName(''); setEmpPin(''); setEmpError('');
    setMemberPhone(''); setMemberPin(''); setMemberError('');
    setRegForm({ name: '', phone: '', email: '', pin: '', pinConfirm: '' }); setRegError('');
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: '10px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
    color: '#fff', outline: 'none', fontSize: '0.95rem',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '6px',
  };

  /* ================================================================ */
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at 20% 50%, rgba(0,242,254,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(79,172,254,0.05) 0%, transparent 60%), #080d18',
      padding: '20px',
    }}>
      <div style={{
        width: '100%', maxWidth: '440px',
        animation: shake ? 'shake 0.4s ease' : 'fadeIn 0.4s ease',
      }}>

        {/* ===== BRAND HEADER ===== */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '18px', background: 'linear-gradient(135deg, #00f2fe22, #4facfe22)', border: '1px solid rgba(0,242,254,0.3)', marginBottom: '14px' }}>
            <Snowflake size={30} color="#00f2fe" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff' }}>มายมอสแช่แข็ง</div>
          <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px' }}>ระบบ POS อาหารแช่แข็งเกรดพรีเมียม</div>
        </div>

        {/* ===== MAIN SCREEN ===== */}
        {screen === 'MAIN' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Admin */}
            <button onClick={() => setScreen('ADMIN_PIN')} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '18px 20px', borderRadius: '14px', background: 'linear-gradient(135deg, rgba(0,242,254,0.08), rgba(79,172,254,0.06))', border: '1px solid rgba(0,242,254,0.2)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#00f2fe')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(0,242,254,0.2)')}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(0,242,254,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Shield size={22} color="#00f2fe" />
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#fff' }}>ผู้ดูแลระบบ (Admin)</div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>เข้าใช้งานด้วย PIN รหัสลับ</div>
              </div>
            </button>

            {/* Employee */}
            <button onClick={() => setScreen('EMPLOYEE_LOGIN')} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '18px 20px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#00d084')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(0,208,132,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Users size={22} color="#00d084" />
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#fff' }}>พนักงาน (Employee)</div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>เข้าใช้งานด้วยชื่อและ PIN</div>
              </div>
            </button>

            {/* Member Login */}
            <button onClick={openMemberLogin} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '18px 20px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#ffb800')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(255,184,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Users size={22} color="#ffb800" />
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#fff' }}>สมาชิก (Member Login)</div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>เข้าสู่ระบบด้วยเบอร์โทร + PIN</div>
              </div>
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#334155', fontSize: '0.78rem' }}>
              <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
              หรือ
              <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
            </div>

            {/* Register */}
            <button onClick={() => setScreen('REGISTER')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '14px', borderRadius: '14px', background: 'transparent', border: '1px dashed rgba(79,172,254,0.35)', cursor: 'pointer', color: '#4facfe', fontWeight: 500, fontSize: '0.9rem', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(79,172,254,0.06)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
              <UserPlus size={18} /> สมัครสมาชิกใหม่
            </button>
          </div>
        )}

        {/* ===== ADMIN PIN SCREEN ===== */}
        {screen === 'ADMIN_PIN' && (
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,242,254,0.15)', borderRadius: '20px', padding: '32px 28px' }}>
            <button onClick={goBack} style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', cursor: 'pointer', fontSize: '0.85rem' }}>
              <ChevronLeft size={18} /> ย้อนกลับ
            </button>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Shield size={36} color="#00f2fe" style={{ marginBottom: '10px' }} />
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>เข้าสู่ระบบ Admin</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>กรอก PIN 4 หลัก</div>
            </div>

            {/* PIN dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginBottom: '24px' }}>
              {[0, 1, 2, 3].map(i => (
                <div key={i} style={{
                  width: '18px', height: '18px', borderRadius: '50%',
                  background: i < pin.length ? '#00f2fe' : 'rgba(255,255,255,0.1)',
                  border: '2px solid',
                  borderColor: i < pin.length ? '#00f2fe' : 'rgba(255,255,255,0.2)',
                  transition: 'all 0.15s',
                  transform: i < pin.length ? 'scale(1.2)' : 'scale(1)',
                }} />
              ))}
            </div>

            {pinError && (
              <div style={{ textAlign: 'center', color: '#ff5a5f', fontSize: '0.85rem', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                ❌ {pinError}
              </div>
            )}

            {/* Keypad */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((key, idx) => (
                <button
                  key={idx}
                  onClick={() => key === '⌫' ? handlePinDelete() : key && handlePinKey(key)}
                  disabled={!key && key !== '0'}
                  style={{
                    height: '58px', borderRadius: '12px', fontSize: key === '⌫' ? '1.1rem' : '1.3rem',
                    fontWeight: 600, cursor: key === '' ? 'default' : 'pointer',
                    background: key === '' ? 'transparent' : key === '⌫' ? 'rgba(255,90,95,0.12)' : 'rgba(255,255,255,0.05)',
                    border: key === '' ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    color: key === '⌫' ? '#ff5a5f' : '#fff',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { if (key) e.currentTarget.style.background = key === '⌫' ? 'rgba(255,90,95,0.25)' : 'rgba(0,242,254,0.1)'; }}
                  onMouseLeave={e => { if (key) e.currentTarget.style.background = key === '⌫' ? 'rgba(255,90,95,0.12)' : 'rgba(255,255,255,0.05)'; }}
                >
                  {key === '⌫' ? <Delete size={20} /> : key}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===== EMPLOYEE LOGIN ===== */}
        {screen === 'EMPLOYEE_LOGIN' && (
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,208,132,0.2)', borderRadius: '20px', padding: '28px' }}>
            <button onClick={goBack} style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', cursor: 'pointer', fontSize: '0.85rem' }}>
              <ChevronLeft size={18} /> ย้อนกลับ
            </button>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Users size={36} color="#00d084" style={{ marginBottom: '10px' }} />
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>เข้าสู่ระบบพนักงาน</div>
            </div>
            <form onSubmit={handleEmployeeLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={labelStyle}>ชื่อพนักงาน</label>
                <input type="text" value={empName} onChange={e => { setEmpName(e.target.value); setEmpError(''); }}
                  placeholder="กรอกชื่อของคุณ" style={inputStyle} autoFocus />
              </div>
              <div>
                <label style={labelStyle}>PIN (4 หลัก)</label>
                <div style={{ position: 'relative' }}>
                  <input type={showEmpPin ? 'text' : 'password'} value={empPin}
                    onChange={e => { setEmpPin(e.target.value); setEmpError(''); }}
                    placeholder="••••" maxLength={8} style={{ ...inputStyle, paddingRight: '48px', letterSpacing: '0.3em' }} />
                  <button type="button" onClick={() => setShowEmpPin(v => !v)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', cursor: 'pointer' }}>
                    {showEmpPin ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              {empError && <div style={{ color: '#ff5a5f', fontSize: '0.85rem', textAlign: 'center' }}>❌ {empError}</div>}
              <button type="submit" style={{ padding: '13px', borderRadius: '12px', background: 'linear-gradient(135deg, #00d084, #00b36d)', color: '#000', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', marginTop: '4px' }}>
                เข้าสู่ระบบ
              </button>
            </form>
          </div>
        )}

        {/* ===== MEMBER LOGIN ===== */}
        {screen === 'MEMBER_LOGIN' && (
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,184,0,0.2)', borderRadius: '20px', padding: '28px' }}>
            <button onClick={goBack} style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', cursor: 'pointer', fontSize: '0.85rem' }}>
              <ChevronLeft size={18} /> ย้อนกลับ
            </button>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Users size={36} color="#ffb800" style={{ marginBottom: '10px' }} />
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>เข้าสู่ระบบสมาชิก</div>
            </div>
            <form onSubmit={handleMemberLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={labelStyle}>เบอร์โทรหรืออีเมล</label>
                <input type="text" value={memberPhone} onChange={e => { setMemberPhone(e.target.value); setMemberError(''); }}
                  placeholder="08X-XXX-XXXX หรือ email" style={inputStyle} autoFocus />
              </div>
              <div>
                <label style={labelStyle}>PIN ของคุณ</label>
                <div style={{ position: 'relative' }}>
                  <input type={showMemberPin ? 'text' : 'password'} value={memberPin}
                    onChange={e => { setMemberPin(e.target.value); setMemberError(''); }}
                    placeholder="••••" maxLength={8} style={{ ...inputStyle, paddingRight: '48px', letterSpacing: '0.3em' }} />
                  <button type="button" onClick={() => setShowMemberPin(v => !v)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', cursor: 'pointer' }}>
                    {showMemberPin ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              {memberError && <div style={{ color: '#ff5a5f', fontSize: '0.85rem', textAlign: 'center' }}>❌ {memberError}</div>}
              <button type="submit" style={{ padding: '13px', borderRadius: '12px', background: 'linear-gradient(135deg, #ffb800, #f59e0b)', color: '#000', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer' }}>
                เข้าสู่ระบบ
              </button>
              <button type="button" onClick={() => setScreen('REGISTER')} style={{ color: '#4facfe', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', textAlign: 'center' }}>
                ยังไม่มีบัญชี? สมัครสมาชิกที่นี่
              </button>
            </form>
          </div>
        )}

        {/* ===== REGISTER ===== */}
        {screen === 'REGISTER' && (
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(79,172,254,0.2)', borderRadius: '20px', padding: '28px' }}>
            <button onClick={goBack} style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', cursor: 'pointer', fontSize: '0.85rem' }}>
              <ChevronLeft size={18} /> ย้อนกลับ
            </button>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <UserPlus size={36} color="#4facfe" style={{ marginBottom: '10px' }} />
              <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>สมัครสมาชิกใหม่</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>สมัครฟรี! รับสิทธิ์ติดตามคำสั่งซื้อ</div>
            </div>
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={labelStyle}>ชื่อ-นามสกุล *</label>
                <input type="text" value={regForm.name} onChange={e => { setRegForm(f => ({ ...f, name: e.target.value })); setRegError(''); }}
                  placeholder="เช่น คุณสมชาย ใจดี" style={inputStyle} autoFocus required />
              </div>
              <div>
                <label style={labelStyle}>เบอร์โทรศัพท์ *</label>
                <input type="tel" value={regForm.phone} onChange={e => { setRegForm(f => ({ ...f, phone: e.target.value })); setRegError(''); }}
                  placeholder="08X-XXX-XXXX" style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>อีเมล (ไม่บังคับ)</label>
                <input type="email" value={regForm.email} onChange={e => setRegForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="email@example.com" style={inputStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>PIN (4 หลัก) *</label>
                  <div style={{ position: 'relative' }}>
                    <input type={showRegPin ? 'text' : 'password'} value={regForm.pin}
                      onChange={e => { setRegForm(f => ({ ...f, pin: e.target.value })); setRegError(''); }}
                      placeholder="••••" maxLength={8} style={{ ...inputStyle, paddingRight: '40px', letterSpacing: '0.3em' }} required />
                    <button type="button" onClick={() => setShowRegPin(v => !v)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', cursor: 'pointer' }}>
                      {showRegPin ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>ยืนยัน PIN *</label>
                  <input type="password" value={regForm.pinConfirm}
                    onChange={e => { setRegForm(f => ({ ...f, pinConfirm: e.target.value })); setRegError(''); }}
                    placeholder="••••" maxLength={8} style={{ ...inputStyle, letterSpacing: '0.3em' }} required />
                </div>
              </div>
              {regError && <div style={{ color: '#ff5a5f', fontSize: '0.85rem', textAlign: 'center' }}>❌ {regError}</div>}
              <button type="submit" style={{ padding: '13px', borderRadius: '12px', background: 'linear-gradient(135deg, #4facfe, #00f2fe)', color: '#000', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', marginTop: '4px' }}>
                สมัครสมาชิก
              </button>
              <button type="button" onClick={() => setScreen('MEMBER_LOGIN')} style={{ color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', textAlign: 'center' }}>
                มีบัญชีแล้ว? เข้าสู่ระบบ
              </button>
            </form>
          </div>
        )}

      </div>

      <style>{`
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Register() {
  const [formData, setFormData] = useState({
    phoneNumber: '', password: '', name: '', address: '', lat: 10.762622, lng: 106.660172
  });
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      window.location.href = '/login';
    } catch (err) {
      setError(err.response?.data?.error || 'Đăng ký thất bại');
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '2rem 0' }}>
      <div className="glass-panel animate-in" style={{ width: '100%', maxWidth: '500px' }}>
        <h2 style={{ textAlign: 'center', color: 'var(--primary)', marginBottom: '1.5rem' }}>Đăng Ký Gia Đình</h2>
        {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        <form onSubmit={handleRegister}>
          <div className="input-group">
            <label>Tên chủ hộ / Đại diện gia đình</label>
            <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
          </div>
          <div className="input-group">
            <label>Số điện thoại</label>
            <input type="text" value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} required />
          </div>
          <div className="input-group">
            <label>Mật khẩu</label>
            <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
          </div>
          <div className="input-group">
            <label>Địa chỉ</label>
            <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} required />
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--warning)', marginBottom: '1rem' }}>* Vĩ độ và Kinh độ tạm thời được set mặc định TP.HCM. Trong thực tế sẽ lấy bằng Geolocation API.</p>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Đăng ký</button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)' }}>
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}

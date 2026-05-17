import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Dashboard() {
  const [medicines, setMedicines] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const medRes = await api.get('/medicines');
      setMedicines(medRes.data);
      
      const reqRes = await api.get('/shares/received');
      setReceivedRequests(reqRes.data);
    } catch (err) {
      if(err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('family');
    navigate('/login');
  };

  const addMedicine = async (e) => {
    e.preventDefault();
    const name = e.target.name.value;
    const expiryDate = e.target.expiryDate.value;
    try {
      await api.post('/medicines', { name, expiryDate, isShared: true });
      loadData();
      e.target.reset();
    } catch (err) {
      alert('Lỗi thêm thuốc');
    }
  };

  const acceptRequest = async (id) => {
    try {
      await api.put(`/shares/${id}/accept`);
      loadData();
    } catch (err) {
      alert('Lỗi chấp nhận yêu cầu');
    }
  };

  return (
    <div>
      <nav style={{ background: 'var(--glass-bg)', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: 'var(--glass-shadow)' }}>
        <h2 style={{ color: 'var(--primary)', margin: 0 }}>Tủ Thuốc Gia Đình</h2>
        <div>
          <Link to="/search" className="btn btn-outline" style={{ marginRight: '1rem' }}>Tìm Thuốc Quanh Đây</Link>
          <button className="btn btn-danger" onClick={handleLogout}>Đăng xuất</button>
        </div>
      </nav>

      <div className="container" style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* Thuốc của mình */}
        <div className="glass-panel animate-in">
          <h3>Thuốc Đang Chia Sẻ</h3>
          <form onSubmit={addMedicine} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', marginTop: '1rem' }}>
            <input type="text" name="name" placeholder="Tên thuốc..." className="input-group" style={{ flex: 1, margin: 0 }} required />
            <input type="date" name="expiryDate" className="input-group" style={{ margin: 0 }} required />
            <button type="submit" className="btn btn-primary">+</button>
          </form>
          
          <ul style={{ listStyle: 'none' }}>
            {medicines.map(m => (
              <li key={m.id} style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between' }}>
                <span><strong>{m.name}</strong> (HSD: {new Date(m.expiryDate).toLocaleDateString()})</span>
                <span style={{ color: m.isShared ? 'var(--success)' : 'var(--text-muted)' }}>{m.isShared ? 'Đang Share' : 'Ẩn'}</span>
              </li>
            ))}
            {medicines.length === 0 && <p style={{ color: 'var(--text-muted)' }}>Chưa có thuốc nào.</p>}
          </ul>
        </div>

        {/* Yêu cầu gửi đến mình */}
        <div className="glass-panel animate-in" style={{ animationDelay: '0.2s' }}>
          <h3>Người Khác Xin Thuốc</h3>
          <ul style={{ listStyle: 'none', marginTop: '1rem' }}>
            {receivedRequests.map(r => (
              <li key={r.id} style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', marginBottom: '1rem', background: 'rgba(255,255,255,0.4)', borderRadius: '8px' }}>
                <p><strong>{r.Sender.name}</strong> muốn xin <strong>{r.Medicine.name}</strong></p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Trạng thái: {r.status}</p>
                {r.status === 'PENDING' && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <button onClick={() => acceptRequest(r.id)} className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', marginRight: '0.5rem' }}>Chấp nhận</button>
                    {/* Từ chối left as exercise */}
                  </div>
                )}
                {r.status === 'ACCEPTED' && r.Sender.phoneNumber && (
                  <p style={{ color: 'var(--primary)', marginTop: '0.5rem' }}>SĐT liên hệ: {r.Sender.phoneNumber}</p>
                )}
              </li>
            ))}
            {receivedRequests.length === 0 && <p style={{ color: 'var(--text-muted)' }}>Chưa có yêu cầu nào.</p>}
          </ul>
        </div>

      </div>
    </div>
  );
}

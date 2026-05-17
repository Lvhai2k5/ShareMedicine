import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function SearchMap() {
  const [radius, setRadius] = useState(5);
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  const handleSearch = async () => {
    try {
      const res = await api.get(`/medicines/search?radius=${radius}`);
      setResults(res.data);
    } catch (err) {
      if(err.response?.status === 401) navigate('/login');
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  const requestMedicine = async (medicineId, receiverId) => {
    try {
      await api.post('/shares', { medicineId, receiverId });
      alert('Đã gửi yêu cầu thành công!');
    } catch (err) {
      alert(err.response?.data?.error || 'Lỗi gửi yêu cầu');
    }
  };

  return (
    <div>
      <nav style={{ background: 'var(--glass-bg)', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: 'var(--glass-shadow)' }}>
        <h2 style={{ color: 'var(--primary)', margin: 0 }}>Tìm Thuốc Quanh Đây</h2>
        <Link to="/dashboard" className="btn btn-outline">Về Dashboard</Link>
      </nav>

      <div className="container" style={{ marginTop: '2rem' }}>
        <div className="glass-panel animate-in" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label style={{ fontWeight: 'bold' }}>Bán kính (km):</label>
          <input 
            type="number" 
            value={radius} 
            onChange={e => setRadius(e.target.value)} 
            className="input-group" 
            style={{ width: '100px', margin: 0, padding: '0.5rem' }} 
          />
          <button onClick={handleSearch} className="btn btn-primary">Tìm Kiếm</button>
        </div>

        <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {results.map(r => (
            <div key={r.medicineId} className="glass-panel animate-in" style={{ padding: '1.5rem' }}>
              <h3 style={{ color: 'var(--primary)' }}>{r.medicineName}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Nhà: <strong>{r.familyName}</strong> <br/>
                Cách bạn: <strong>{r.distance.toFixed(2)} km</strong>
              </p>
              <button onClick={() => requestMedicine(r.medicineId, r.familyId)} className="btn btn-outline" style={{ width: '100%' }}>Xin Thuốc Này</button>
            </div>
          ))}
          {results.length === 0 && <p>Không tìm thấy thuốc nào trong bán kính này.</p>}
        </div>
      </div>
    </div>
  );
}

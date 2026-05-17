const express = require('express');
const { Medicine, Family, sequelize } = require('../models');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

// Lấy tủ thuốc của gia đình mình
router.get('/', authenticateToken, async (req, res) => {
  try {
    const medicines = await Medicine.findAll({ where: { familyId: req.user.familyId } });
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Thêm thuốc mới
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, expiryDate, isShared } = req.body;
    const medicine = await Medicine.create({
      name,
      expiryDate,
      isShared: isShared !== undefined ? isShared : true,
      familyId: req.user.familyId
    });
    res.status(201).json(medicine);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Cập nhật trạng thái thuốc (isShared)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { isShared } = req.body;
    
    const medicine = await Medicine.findOne({ where: { id, familyId: req.user.familyId } });
    if (!medicine) return res.status(404).json({ error: 'Không tìm thấy thuốc' });

    medicine.isShared = isShared;
    await medicine.save();
    res.json(medicine);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Xóa thuốc
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const medicine = await Medicine.findOne({ where: { id, familyId: req.user.familyId } });
    if (!medicine) return res.status(404).json({ error: 'Không tìm thấy thuốc' });

    await medicine.destroy();
    res.json({ message: 'Đã xóa thuốc' });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Tìm kiếm thuốc quanh đây (Tính khoảng cách bằng Haversine)
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { radius = 5 } = req.query; // Bán kính mặc định 5km
    
    // Lấy tọa độ của người đang request
    const myFamily = await Family.findByPk(req.user.familyId);
    if (!myFamily) return res.status(404).json({ error: 'Không tìm thấy thông tin gia đình' });

    const { lat, lng } = myFamily;

    // Truy vấn các loại thuốc đang được share, chưa hết hạn, và gia đình đó trong bán kính R
    // KHÔNG lấy thuốc của chính mình
    const [results] = await sequelize.query(`
      SELECT 
        m.id AS medicineId, m.name AS medicineName, m.expiryDate,
        f.id AS familyId, f.name AS familyName, f.lat, f.lng,
        ( 6371 * acos( cos( radians(:lat) ) * cos( radians( f.lat ) ) 
        * cos( radians( f.lng ) - radians(:lng) ) + sin( radians(:lat) ) 
        * sin( radians( f.lat ) ) ) ) AS distance
      FROM Medicines m
      JOIN Families f ON m.familyId = f.id
      WHERE m.isShared = true 
        AND m.familyId != :myFamilyId
        AND m.expiryDate >= CURDATE()
      HAVING distance <= :radius
      ORDER BY distance ASC
    `, {
      replacements: { lat, lng, myFamilyId: req.user.familyId, radius: parseFloat(radius) }
    });

    // Lọc bỏ thông tin lat, lng thật sự nếu muốn ẩn định vị, 
    // hoặc giữ lại để front-end hiển thị ước lượng trên bản đồ mà chưa vẽ đường cụ thể.
    // Ở đây ta giữ lại distance và familyName.
    const safeResults = results.map(r => ({
      medicineId: r.medicineId,
      medicineName: r.medicineName,
      expiryDate: r.expiryDate,
      familyId: r.familyId,
      familyName: r.familyName,
      distance: r.distance
    }));

    res.json(safeResults);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;

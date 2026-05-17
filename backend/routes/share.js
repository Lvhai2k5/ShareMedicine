const express = require('express');
const { ShareRequest, Medicine, Family } = require('../models');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

// Tạo yêu cầu xin thuốc
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { medicineId, receiverId } = req.body; // receiverId is the family owning the medicine
    const senderId = req.user.familyId;

    if (senderId === receiverId) return res.status(400).json({ error: 'Không thể xin thuốc của chính mình' });

    // Kiểm tra xem đã có request PENDING chưa
    const existing = await ShareRequest.findOne({
      where: { senderId, receiverId, medicineId, status: 'PENDING' }
    });
    if (existing) return res.status(400).json({ error: 'Bạn đã gửi yêu cầu xin thuốc này rồi' });

    const request = await ShareRequest.create({
      senderId,
      receiverId,
      medicineId,
      status: 'PENDING'
    });

    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Lấy danh sách yêu cầu nhận được (Mình là người cho thuốc)
router.get('/received', authenticateToken, async (req, res) => {
  try {
    const requests = await ShareRequest.findAll({
      where: { receiverId: req.user.familyId },
      include: [
        { model: Family, as: 'Sender', attributes: ['id', 'name', 'lat', 'lng', 'phoneNumber', 'address'] },
        { model: Medicine, attributes: ['id', 'name'] }
      ]
    });
    
    // Nếu chưa ACCEPTED thì ẩn thông tin SĐT và địa chỉ của Sender
    const safeRequests = requests.map(req => {
      const r = req.toJSON();
      if (r.status !== 'ACCEPTED') {
        delete r.Sender.phoneNumber;
        delete r.Sender.address;
      }
      return r;
    });

    res.json(safeRequests);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Lấy danh sách yêu cầu đã gửi (Mình là người xin thuốc)
router.get('/sent', authenticateToken, async (req, res) => {
  try {
    const requests = await ShareRequest.findAll({
      where: { senderId: req.user.familyId },
      include: [
        { model: Family, as: 'Receiver', attributes: ['id', 'name', 'lat', 'lng', 'phoneNumber', 'address'] },
        { model: Medicine, attributes: ['id', 'name'] }
      ]
    });

    // Nếu chưa ACCEPTED thì ẩn thông tin SĐT và địa chỉ của Receiver
    const safeRequests = requests.map(req => {
      const r = req.toJSON();
      if (r.status !== 'ACCEPTED') {
        delete r.Receiver.phoneNumber;
        delete r.Receiver.address;
      }
      return r;
    });

    res.json(safeRequests);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Chấp nhận yêu cầu
router.put('/:id/accept', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const request = await ShareRequest.findOne({ where: { id, receiverId: req.user.familyId } });
    if (!request) return res.status(404).json({ error: 'Không tìm thấy yêu cầu' });

    request.status = 'ACCEPTED';
    await request.save();
    res.json(request);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Từ chối yêu cầu
router.put('/:id/reject', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const request = await ShareRequest.findOne({ where: { id, receiverId: req.user.familyId } });
    if (!request) return res.status(404).json({ error: 'Không tìm thấy yêu cầu' });

    request.status = 'REJECTED';
    await request.save();
    res.json(request);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Lấy chi tiết yêu cầu
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const request = await ShareRequest.findOne({
      where: { id },
      include: [
        { model: Family, as: 'Sender' },
        { model: Family, as: 'Receiver' },
        { model: Medicine }
      ]
    });
    if (!request) return res.status(404).json({ error: 'Không tìm thấy' });

    if (request.senderId !== req.user.familyId && request.receiverId !== req.user.familyId) {
      return res.status(403).json({ error: 'Không có quyền truy cập' });
    }

    const result = request.toJSON();
    
    if (result.status !== 'ACCEPTED') {
      if (req.user.familyId === result.senderId) {
        delete result.Receiver.phoneNumber;
        delete result.Receiver.address;
      } else {
        delete result.Sender.phoneNumber;
        delete result.Sender.address;
      }
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;

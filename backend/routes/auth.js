const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Account, Family } = require('../models');

const router = express.Router();

// Đăng ký
router.post('/register', async (req, res) => {
  try {
    const { phoneNumber, password, name, address, lat, lng } = req.body;
    
    // Check existing account
    const existing = await Account.findOne({ where: { phoneNumber } });
    if (existing) return res.status(400).json({ error: 'Số điện thoại đã tồn tại' });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create Account and Family in transaction
    const result = await Account.sequelize.transaction(async (t) => {
      const account = await Account.create({ phoneNumber, password: hashedPassword }, { transaction: t });
      const family = await Family.create({
        name,
        phoneNumber,
        address,
        lat,
        lng,
        accountId: account.id
      }, { transaction: t });
      
      return { account, family };
    });

    res.status(201).json({ message: 'Đăng ký thành công', family: result.family });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Đăng nhập
router.post('/login', async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;
    
    const account = await Account.findOne({ where: { phoneNumber } });
    if (!account) return res.status(400).json({ error: 'Sai số điện thoại hoặc mật khẩu' });

    const validPass = await bcrypt.compare(password, account.password);
    if (!validPass) return res.status(400).json({ error: 'Sai số điện thoại hoặc mật khẩu' });

    const family = await Family.findOne({ where: { accountId: account.id } });
    
    // Generate JWT
    const token = jwt.sign(
      { accountId: account.id, familyId: family.id }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );

    res.json({ message: 'Đăng nhập thành công', token, family });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;

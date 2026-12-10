const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../src/config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'rahasia_ponexa_super_aman_2026';

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { full_name, name, nickname, email, password, phone, birth_date, gender } = req.body;
    const resolvedFullName = full_name || name;

    if (!resolvedFullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'full_name, email, dan password wajib diisi',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await pool.query(
      'SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar',
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const { rows } = await pool.query(
      `INSERT INTO users (full_name, nickname, email, password_hash, phone, birth_date, gender)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, full_name, nickname, email, phone, birth_date, gender, role, created_at`,
      [
        String(resolvedFullName).trim(),
        nickname ? String(nickname).trim() : null,
        normalizedEmail,
        passwordHash,
        phone ? String(phone).trim() : null,
        birth_date || null,
        gender ? String(gender).trim() : null,
      ]
    );

    const user = rows[0];
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      token,
      data: user,
    });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal melakukan registrasi',
      error: err.message,
    });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const { rows } = await pool.query(
      `SELECT id, full_name, nickname, email, password_hash, phone, birth_date, gender, role, created_at
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah',
      });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(String(password), user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah',
      });
    }

    const token = generateToken(user);
    const { password_hash, ...safeUser } = user;

    return res.json({
      success: true,
      message: 'Login berhasil',
      token,
      data: safeUser,
    });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal melakukan login',
      error: err.message,
    });
  }
};

// POST /api/auth/logout
exports.logout = async (req, res) => {
  return res.json({
    success: true,
    message: 'Logout berhasil. Silakan hapus token di sisi klien.',
  });
};

// GET /api/auth/profile
exports.getProfile = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, full_name, nickname, email, phone, birth_date, gender, role, created_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan',
      });
    }

    return res.json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    console.error('getProfile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data profil',
      error: err.message,
    });
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const { full_name, name, nickname, phone, birth_date, gender } = req.body;
    const resolvedFullName = full_name || name;

    const currentRes = await pool.query(
      `SELECT id, full_name, nickname, phone, birth_date, gender
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [req.user.id]
    );

    if (currentRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan',
      });
    }

    const current = currentRes.rows[0];
    const nextFullName =
      resolvedFullName !== undefined && String(resolvedFullName).trim()
        ? String(resolvedFullName).trim()
        : current.full_name;
    const nextNickname =
      nickname !== undefined ? (nickname ? String(nickname).trim() : null) : current.nickname;
    const nextPhone =
      phone !== undefined ? (phone ? String(phone).trim() : null) : current.phone;
    const nextBirthDate =
      birth_date !== undefined ? (birth_date || null) : current.birth_date;
    const nextGender =
      gender !== undefined ? (gender ? String(gender).trim() : null) : current.gender;

    const { rows } = await pool.query(
      `UPDATE users
       SET full_name = $1, nickname = $2, phone = $3, birth_date = $4, gender = $5
       WHERE id = $6
       RETURNING id, full_name, nickname, email, phone, birth_date, gender, role, created_at`,
      [nextFullName, nextNickname, nextPhone, nextBirthDate, nextGender, req.user.id]
    );

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui',
      data: rows[0],
    });
  } catch (err) {
    console.error('updateProfile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui profil',
      error: err.message,
    });
  }
};
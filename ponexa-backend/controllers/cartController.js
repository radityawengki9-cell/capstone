const pool = require('../src/config/db');

// GET /api/cart
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await pool.query(
      `SELECT
         ci.id,
         ci.user_id,
         ci.variant_id,
         ci.quantity,
         ci.is_selected,
         ci.created_at,
         pv.storage_gb,
         pv.color_name,
         pv.color_hex,
         pv.price,
         pv.original_price,
         pv.stock,
         pv.image_url,
         p.id AS product_id,
         p.name AS product_name,
         p.slug AS product_slug
       FROM cart_items ci
       JOIN product_variants pv ON ci.variant_id = pv.id
       JOIN products p ON pv.product_id = p.id
       WHERE ci.user_id = $1
       ORDER BY ci.created_at DESC, ci.id DESC`,
      [userId]
    );

    let totalItems = 0;
    let totalSelectedItems = 0;
    let selectedSubtotal = 0;

    for (const item of rows) {
      const qty = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;
      totalItems += qty;

      if (item.is_selected) {
        totalSelectedItems += qty;
        selectedSubtotal += qty * price;
      }
    }

    return res.json({
      success: true,
      data: {
        items: rows,
        summary: {
          total_items: totalItems,
          total_selected_items: totalSelectedItems,
          selected_subtotal: selectedSubtotal,
        },
      },
    });
  } catch (err) {
    console.error('getCart error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil isi keranjang',
      error: err.message,
    });
  }
};

// POST /api/cart
exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { variant_id, quantity = 1, is_selected = true } = req.body;

    const variantIdNum = Number(variant_id);
    const qtyNum = Number(quantity);

    if (!variantIdNum || Number.isNaN(variantIdNum)) {
      return res.status(400).json({
        success: false,
        message: 'variant_id wajib diisi dan berupa angka valid',
      });
    }

    if (!qtyNum || Number.isNaN(qtyNum) || qtyNum < 1) {
      return res.status(400).json({
        success: false,
        message: 'quantity minimal 1',
      });
    }

    const variantCheck = await pool.query(
      'SELECT id, stock FROM product_variants WHERE id = $1 LIMIT 1',
      [variantIdNum]
    );

    if (variantCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Varian produk tidak ditemukan',
      });
    }

    const availableStock = Number(variantCheck.rows[0].stock) || 0;

    const existingItem = await pool.query(
      `SELECT id, quantity, is_selected
       FROM cart_items
       WHERE user_id = $1 AND variant_id = $2
       LIMIT 1`,
      [userId, variantIdNum]
    );

    if (existingItem.rows.length > 0) {
      const current = existingItem.rows[0];
      const newQty = Number(current.quantity) + qtyNum;

      if (newQty > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Stok tidak mencukupi (tersedia: ${availableStock})`,
        });
      }

      const nextSelected =
        typeof is_selected === 'boolean' ? is_selected : current.is_selected;

      const { rows } = await pool.query(
        `UPDATE cart_items
         SET quantity = $1, is_selected = $2
         WHERE id = $3 AND user_id = $4
         RETURNING id, user_id, variant_id, quantity, is_selected, created_at`,
        [newQty, nextSelected, current.id, userId]
      );

      return res.status(200).json({
        success: true,
        message: 'Jumlah item di keranjang diperbarui',
        data: rows[0],
      });
    }

    if (qtyNum > availableStock) {
      return res.status(400).json({
        success: false,
        message: `Stok tidak mencukupi (tersedia: ${availableStock})`,
      });
    }

    const { rows } = await pool.query(
      `INSERT INTO cart_items (user_id, variant_id, quantity, is_selected)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, variant_id, quantity, is_selected, created_at`,
      [userId, variantIdNum, qtyNum, Boolean(is_selected)]
    );

    return res.status(201).json({
      success: true,
      message: 'Item berhasil ditambahkan ke keranjang',
      data: rows[0],
    });
  } catch (err) {
    console.error('addToCart error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan item ke keranjang',
      error: err.message,
    });
  }
};

// PUT /api/cart/:id
exports.updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const cartItemId = Number(req.params.id);
    const { quantity, is_selected } = req.body;

    if (!cartItemId || Number.isNaN(cartItemId)) {
      return res.status(400).json({
        success: false,
        message: 'ID item keranjang tidak valid',
      });
    }

    const existing = await pool.query(
      `SELECT ci.id, ci.quantity, ci.is_selected, pv.stock
       FROM cart_items ci
       JOIN product_variants pv ON ci.variant_id = pv.id
       WHERE ci.id = $1 AND ci.user_id = $2
       LIMIT 1`,
      [cartItemId, userId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item keranjang tidak ditemukan',
      });
    }

    const current = existing.rows[0];

    if (quantity !== undefined) {
      const qtyNum = Number(quantity);
      if (Number.isNaN(qtyNum) || qtyNum < 0) {
        return res.status(400).json({
          success: false,
          message: 'quantity tidak boleh negatif',
        });
      }

      if (qtyNum === 0) {
        await pool.query(
          'DELETE FROM cart_items WHERE id = $1 AND user_id = $2',
          [cartItemId, userId]
        );
        return res.json({
          success: true,
          message: 'Item dihapus dari keranjang karena quantity 0',
        });
      }

      if (qtyNum > Number(current.stock)) {
        return res.status(400).json({
          success: false,
          message: `Stok tidak mencukupi (tersedia: ${current.stock})`,
        });
      }
    }

    const nextQty = quantity !== undefined ? Number(quantity) : current.quantity;
    const nextSelected =
      typeof is_selected === 'boolean' ? is_selected : current.is_selected;

    const { rows } = await pool.query(
      `UPDATE cart_items
       SET quantity = $1, is_selected = $2
       WHERE id = $3 AND user_id = $4
       RETURNING id, user_id, variant_id, quantity, is_selected, created_at`,
      [nextQty, nextSelected, cartItemId, userId]
    );

    return res.json({
      success: true,
      message: 'Item keranjang berhasil diperbarui',
      data: rows[0],
    });
  } catch (err) {
    console.error('updateCartItem error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui item keranjang',
      error: err.message,
    });
  }
};

// DELETE /api/cart/:id
exports.removeCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const cartItemId = Number(req.params.id);

    if (!cartItemId || Number.isNaN(cartItemId)) {
      return res.status(400).json({
        success: false,
        message: 'ID item keranjang tidak valid',
      });
    }

    const { rows } = await pool.query(
      `DELETE FROM cart_items
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [cartItemId, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item keranjang tidak ditemukan',
      });
    }

    return res.json({
      success: true,
      message: 'Item berhasil dihapus dari keranjang',
    });
  } catch (err) {
    console.error('removeCartItem error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus item dari keranjang',
      error: err.message,
    });
  }
};
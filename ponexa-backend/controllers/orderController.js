const pool = require('../src/config/db');

function generateOrderCode() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `PNX-${yyyy}${mm}${dd}-${randomDigits}`;
}

// POST /api/orders/checkout
exports.checkout = async (req, res) => {
  const client = await pool.connect();

  try {
    const userId = req.user.id;
    const discountAmount = Math.max(0, Number(req.body?.discount_amount) || 0);

    await client.query('BEGIN');

    const { rows: selectedItems } = await client.query(
      `SELECT
         ci.id AS cart_item_id,
         ci.variant_id,
         ci.quantity,
         pv.price,
         pv.stock,
         pv.storage_gb,
         pv.color_name,
         p.name AS product_name
       FROM cart_items ci
       JOIN product_variants pv ON ci.variant_id = pv.id
       JOIN products p ON pv.product_id = p.id
       WHERE ci.user_id = $1 AND ci.is_selected = true
       FOR UPDATE OF pv`,
      [userId]
    );

    if (selectedItems.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Tidak ada item yang dipilih untuk checkout',
      });
    }

    let subtotal = 0;

    for (const item of selectedItems) {
      const qty = Number(item.quantity);
      const stock = Number(item.stock);
      const unitPrice = Number(item.price);

      if (qty > stock) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: `Stok tidak mencukupi untuk ${item.product_name} (${item.storage_gb}GB - ${item.color_name}). Tersisa: ${stock}`,
        });
      }

      subtotal += qty * unitPrice;
    }

    const appliedDiscount = Math.min(discountAmount, subtotal);
    const totalAmount = subtotal - appliedDiscount;
    const orderCode = generateOrderCode();

    const { rows: orderRows } = await client.query(
      `INSERT INTO orders (user_id, order_code, subtotal, discount_amount, total_amount, status)
       VALUES ($1, $2, $3, $4, $5, 'completed')
       RETURNING id, user_id, order_code, subtotal, discount_amount, total_amount, status, created_at`,
      [userId, orderCode, subtotal, appliedDiscount, totalAmount]
    );

    const newOrder = orderRows[0];
    const insertedItems = [];

    for (const item of selectedItems) {
      const qty = Number(item.quantity);
      const unitPrice = Number(item.price);

      const { rows: oiRows } = await client.query(
        `INSERT INTO order_items (order_id, variant_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)
         RETURNING id, order_id, variant_id, quantity, unit_price`,
        [newOrder.id, item.variant_id, qty, unitPrice]
      );

      await client.query(
        `UPDATE product_variants
         SET stock = stock - $1
         WHERE id = $2`,
        [qty, item.variant_id]
      );

      insertedItems.push({
        ...oiRows[0],
        product_name: item.product_name,
        storage_gb: item.storage_gb,
        color_name: item.color_name,
      });
    }

    const cartItemIds = selectedItems.map((i) => i.cart_item_id);
    await client.query(
      `DELETE FROM cart_items
       WHERE user_id = $1 AND id = ANY($2::int[])`,
      [userId, cartItemIds]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: 'Checkout berhasil',
      data: {
        order: newOrder,
        items: insertedItems,
      },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('checkout error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memproses checkout',
      error: err.message,
    });
  } finally {
    client.release();
  }
};

// GET /api/orders
exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await pool.query(
      `SELECT
         o.id,
         o.order_code,
         o.subtotal,
         o.discount_amount,
         o.total_amount,
         o.status,
         o.created_at,
         COALESCE(
           json_agg(
             json_build_object(
               'id', oi.id,
               'variant_id', oi.variant_id,
               'quantity', oi.quantity,
               'unit_price', oi.unit_price,
               'product_name', p.name,
               'storage_gb', pv.storage_gb,
               'color_name', pv.color_name,
               'image_url', pv.image_url
             )
           ) FILTER (WHERE oi.id IS NOT NULL),
           '[]'
         ) AS items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN product_variants pv ON oi.variant_id = pv.id
       LEFT JOIN products p ON pv.product_id = p.id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC, o.id DESC`,
      [userId]
    );

    return res.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    console.error('getMyOrders error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil riwayat pesanan',
      error: err.message,
    });
  }
};

// GET /api/orders/:id
exports.getOrderDetail = async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = Number(req.params.id);

    if (!orderId || Number.isNaN(orderId)) {
      return res.status(400).json({
        success: false,
        message: 'ID pesanan tidak valid',
      });
    }

    const { rows: orderRows } = await pool.query(
      `SELECT id, user_id, order_code, subtotal, discount_amount, total_amount, status, created_at
       FROM orders
       WHERE id = $1 AND user_id = $2
       LIMIT 1`,
      [orderId, userId]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pesanan tidak ditemukan',
      });
    }

    const { rows: items } = await pool.query(
      `SELECT
         oi.id,
         oi.variant_id,
         oi.quantity,
         oi.unit_price,
         pv.storage_gb,
         pv.color_name,
         pv.color_hex,
         pv.image_url,
         p.id AS product_id,
         p.name AS product_name,
         p.slug AS product_slug
       FROM order_items oi
       JOIN product_variants pv ON oi.variant_id = pv.id
       JOIN products p ON pv.product_id = p.id
       WHERE oi.order_id = $1`,
      [orderId]
    );

    return res.json({
      success: true,
      data: {
        ...orderRows[0],
        items,
      },
    });
  } catch (err) {
    console.error('getOrderDetail error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil detail pesanan',
      error: err.message,
    });
  }
};
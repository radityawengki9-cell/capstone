const pool = require('../src/config/db');

// GET /api/products?search=&brand=&featured=
exports.getAllProducts = async (req, res) => {
  try {
    const { search = '', brand = '', featured = '' } = req.query;

    const conditions = [];
    const params = [];

    if (search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length} OR b.name ILIKE $${params.length})`);
    }

    if (brand.trim() && brand.toLowerCase() !== 'all') {
      params.push(brand.trim().toLowerCase());
      conditions.push(`LOWER(b.slug) = $${params.length}`);
    }

    if (featured === 'true') {
      conditions.push(`p.is_featured = TRUE`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT
        p.id,
        p.name,
        p.slug,
        p.description,
        p.base_price,
        p.rating_avg,
        p.review_count,
        p.warranty_info,
        p.is_featured,
        b.id AS brand_id,
        b.name AS brand_name,
        b.slug AS brand_slug,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', pv.id,
              'storage_gb', pv.storage_gb,
              'color_name', pv.color_name,
              'color_hex', pv.color_hex,
              'price', pv.price,
              'original_price', pv.original_price,
              'stock', pv.stock,
              'image_url', pv.image_url
            )
          ) FILTER (WHERE pv.id IS NOT NULL),
          '[]'
        ) AS variants,
        (to_jsonb(ps.*) - 'id' - 'product_id') AS specs
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      LEFT JOIN product_specs ps ON ps.product_id = p.id
      ${whereClause}
      GROUP BY p.id, b.id, ps.id
      ORDER BY p.id ASC
    `;

    const { rows } = await pool.query(query, params);
    return res.json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    console.error('getAllProducts error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil daftar produk' });
  }
};

// GET /api/products/:idOrSlug
exports.getProductDetail = async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const isNumericId = /^\d+$/.test(idOrSlug);

    const condition = isNumericId ? 'p.id = $1' : 'p.slug = $1';
    const param = isNumericId ? Number(idOrSlug) : idOrSlug;

    const query = `
      SELECT
        p.id,
        p.name,
        p.slug,
        p.description,
        p.base_price,
        p.rating_avg,
        p.review_count,
        p.warranty_info,
        p.is_featured,
        b.id AS brand_id,
        b.name AS brand_name,
        b.slug AS brand_slug,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', pv.id,
              'storage_gb', pv.storage_gb,
              'color_name', pv.color_name,
              'color_hex', pv.color_hex,
              'price', pv.price,
              'original_price', pv.original_price,
              'stock', pv.stock,
              'image_url', pv.image_url
            )
          ) FILTER (WHERE pv.id IS NOT NULL),
          '[]'
        ) AS variants,
        (to_jsonb(ps.*) - 'id' - 'product_id') AS specs
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      LEFT JOIN product_specs ps ON ps.product_id = p.id
      WHERE ${condition}
      GROUP BY p.id, b.id, ps.id
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [param]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }

    return res.json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    console.error('getProductDetail error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil detail produk' });
  }
};

// GET /api/products/compare?ids=1,2,3
exports.compareProducts = async (req, res) => {
  try {
    const rawIds = String(req.query.ids || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^\d+$/.test(s))
      .map(Number);

    const uniqueIds = [...new Set(rawIds)];

    if (uniqueIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Masukkan minimal 2 ID produk valid pada query ?ids=1,2',
      });
    }

    if (uniqueIds.length > 4) {
      return res.status(400).json({
        success: false,
        message: 'Maksimal 4 produk yang dapat dibandingkan sekaligus',
      });
    }

    const query = `
      SELECT
        p.id,
        p.name,
        p.slug,
        p.base_price,
        p.rating_avg,
        p.review_count,
        p.warranty_info,
        b.name AS brand_name,
        b.slug AS brand_slug,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', pv.id,
              'storage_gb', pv.storage_gb,
              'color_name', pv.color_name,
              'color_hex', pv.color_hex,
              'price', pv.price,
              'original_price', pv.original_price,
              'stock', pv.stock,
              'image_url', pv.image_url
            )
          ) FILTER (WHERE pv.id IS NOT NULL),
          '[]'
        ) AS variants,
        (to_jsonb(ps.*) - 'id' - 'product_id') AS specs
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      LEFT JOIN product_specs ps ON ps.product_id = p.id
      WHERE p.id = ANY($1::int[])
      GROUP BY p.id, b.id, ps.id
      ORDER BY array_position($1::int[], p.id)
    `;

    const { rows } = await pool.query(query, [uniqueIds]);

    return res.json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    console.error('compareProducts error:', err);
    return res.status(500).json({ success: false, message: 'Gagal membandingkan produk' });
  }
};
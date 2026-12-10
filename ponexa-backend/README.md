
# Ponexa Backend API

Base URL (Local): `http://localhost:5000`
Header untuk endpoint berlabel **Auth: Ya**:
`Authorization: Bearer <token>`

## Daftar Endpoint

| Fitur            | Method & Endpoint             | Auth  | Request Body / Catatan                                             |
| :--------------- | :---------------------------- | :---- | :----------------------------------------------------------------- |
| Health Check     | `GET /api/health`           | Tidak | Cek koneksi server & database                                      |
| Daftar Produk    | `GET /api/products`         | Tidak | Ambil semua produk & varian                                        |
| Detail Produk    | `GET /api/products/:id`     | Tidak | Detail produk, varian, dan spesifikasi                             |
| Register         | `POST /api/auth/register`   | Tidak | `{ "name", "email", "password" }`                                |
| Login            | `POST /api/auth/login`      | Tidak | `{ "email", "password" }` → return `token`                    |
| Logout           | `POST /api/auth/logout`     | Ya    | Logout user                                                        |
| Lihat Profil     | `GET /api/auth/profile`     | Ya    | Ambil profil user login                                            |
| Update Profil    | `PUT /api/auth/profile`     | Ya    | Update data profil user                                            |
| Lihat Keranjang  | `GET /api/cart`             | Ya    | List item keranjang + detail varian & `summary`                  |
| Tambah Keranjang | `POST /api/cart`            | Ya    | `{ "variant_id": 1, "quantity": 1, "is_selected": true }`        |
| Ubah Keranjang   | `PUT /api/cart/:id`         | Ya    | `{ "quantity": 2, "is_selected": true }`                         |
| Hapus Item Cart  | `DELETE /api/cart/:id`      | Ya    | Hapus item dari keranjang                                          |
| Checkout         | `POST /api/orders/checkout` | Ya    | `{ "discount_amount": 0 }` (checkout item `is_selected: true`) |
| Riwayat Pesanan  | `GET /api/orders`           | Ya    | Daftar pesanan user beserta `items`                              |
| Detail Pesanan   | `GET /api/orders/:id`       | Ya    | Detail 1 pesanan lengkap                                           |

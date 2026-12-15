// Format angka menjadi rupiah, contoh: 5499000 => "Rp 5.499.000"
export function formatRupiah(angka) {
  const nilai = Number(angka);
  if (Number.isNaN(nilai)) return "-";
  return "Rp " + nilai.toLocaleString("id-ID");
}

// Mengubah data produk dari back-end menjadi bentuk datar
// yang dipakai halaman Compare, Cart, dan Home.
export function petakanProduk(produk) {
  const varian = produk.variants?.[0] || {};
  const spek = produk.specs || {};

  return {
    id: produk.id,
    slug: produk.slug,
    name: produk.name,
    brand: produk.brand_name,
    image: varian.image_url,
    variantId: varian.id,
    price: Number(varian.price ?? produk.base_price),
    hargaAsli: varian.original_price,
    warna: varian.color_name,
    rating: produk.rating_avg,
    category: produk.brand_name === "Apple" ? "iOS" : "Android",
    ram: spek.ram_gb ? `${spek.ram_gb} GB` : null,
    storage: varian.storage_gb ? `${varian.storage_gb} GB` : null,
    ukuranLayar: spek.screen_size,
    teknologiPanel: spek.screen_panel,
    refreshRate: spek.refresh_rate ? `${spek.refresh_rate} Hz` : null,
    chipset: spek.chipset,
    kameraUtama: spek.main_camera,
    ultrawide: spek.ultrawide_camera,
    telefoto: spek.telephoto_camera,
    baterai: spek.battery_mah ? `${spek.battery_mah} mAh` : null,
    pengisian: spek.charging_watt ? `${spek.charging_watt} W` : null,
  };
}

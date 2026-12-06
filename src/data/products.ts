export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
}

export const dummyProducts: Product[] = [
  {
    id: "prod-1",
    name: "Sofa Minimalis 3 Dudukan",
    category: "Ruang Tamu",
    price: 3500000,
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
    description: "Sofa kain lembut bergaya Skandinavia dengan rangka kayu solid."
  },
  {
    id: "prod-2",
    name: "Meja Makan Kayu Jati",
    category: "Ruang Makan",
    price: 4200000,
    image: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=600&q=80",
    description: "Meja makan kayu jati alami kapasitas 4–6 orang dengan finishing matte."
  },
  {
    id: "prod-3",
    name: "Kursi Kerja Ergonomis",
    category: "Ruang Kerja",
    price: 1450000,
    image: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=600&q=80",
    description: "Kursi kantor dengan sandaran jaring breathable dan penyangga pinggang."
  },
  {
    id: "prod-4",
    name: "Dipan Tempat Tidur Queen",
    category: "Kamar Tidur",
    price: 2950000,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80",
    description: "Rangka tempat tidur ukuran Queen dengan headboard empuk warna netral."
  },
  {
    id: "prod-5",
    name: "Meja Kopi Bundar",
    category: "Ruang Tamu",
    price: 850000,
    image: "https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=600&q=80",
    description: "Meja kopi bundar modern dengan kaki kayu oak kokoh."
  },
  {
    id: "prod-6",
    name: "Rak Buku 4 Tingkat",
    category: "Ruang Kerja",
    price: 1150000,
    image: "https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=600&q=80",
    description: "Rak penyimpanan terbuka 4 susun untuk buku dan dekorasi ruangan."
  }
];
# Tubes2 Manchester City

![Cover DOMichelis](Cover.png)
<br>
DOMichelis adalah aplikasi web untuk traversal pohon HTML (DOM Tree) menggunakan algoritma Breadth First Search (BFS) dan Depth First Search (DFS) untuk mencari elemen berdasarkan CSS selector.

## Deskripsi Singkat Algoritma

### Breadth First Search (BFS)

BFS menelusuri node per level, dimulai dari root lalu seluruh child pada kedalaman yang sama lebih dulu. Pada aplikasi ini, BFS dipakai untuk mencari elemen pada DOM Tree secara melebar sehingga urutan kunjungan mengikuti level tree.

### Depth First Search (DFS)

DFS menelusuri node sedalam mungkin pada satu cabang sebelum berpindah ke cabang lain. Pada aplikasi ini, DFS dipakai untuk mencari elemen pada DOM Tree secara mendalam dengan pola preorder traversal.

## Fitur Utama

- Input HTML dari URL website atau input HTML manual
- Parsing HTML menjadi DOM Tree
- Pencarian elemen menggunakan BFS atau DFS
- Dukungan CSS selector dasar sesuai spesifikasi:
  - tag selector
  - class selector
  - id selector
  - universal selector
  - combinator ` `, `>`, `+`, `~`
  - selector `href`
- Mode hasil:
  - semua kemunculan
  - top N kemunculan
- Visualisasi DOM Tree
- Statistik pencarian:
  - jumlah elemen ditemukan
  - jumlah node dikunjungi
  - kedalaman maksimum tree
  - waktu pencarian
- Traversal log pada aplikasi dan penyimpanan traversal log ke file `.txt`
- Fitur LCA yang dihitung di backend

## Struktur Folder

- `bin/`
- `doc/`
- `src/backend/`
- `src/frontend/`
- `test/`

## Requirement

- Node.js 18 atau lebih baru
- npm

## Instalasi

### Backend

```bash
cd src/backend
npm install
```

### Frontend

```bash
cd src/frontend
npm install
```

## Cara Menjalankan Aplikasi

### 1. Jalankan backend

```bash
cd src/backend
npm run dev
```

Backend berjalan di:

```text
http://localhost:8080
```

### 2. Jalankan frontend

```bash
cd src/frontend
npm run dev
```

Frontend berjalan di:

```text
http://localhost:3000
```

## Cara Build

### Backend

```bash
cd src/backend
npm run build
```

### Frontend

```bash
cd src/frontend
npm run build
```

## Traversal Log

Setiap pencarian akan menghasilkan traversal log yang juga disimpan ke file `.txt` pada folder:

```text
src/backend/traversal_logs/
```

## Cara Menggunakan

1. Pilih mode input: URL atau HTML.
2. Masukkan URL website atau tempel HTML manual.
3. Masukkan CSS selector.
4. Pilih algoritma traversal: BFS atau DFS.
5. Pilih jumlah hasil: semua kemunculan atau top N.
6. Tekan tombol `CARI ELEMEN`.
7. Lihat visualisasi DOM Tree, statistik, dan traversal log.
8. Untuk fitur LCA, aktifkan mode LCA lalu pilih dua node pada visualisasi.

## Author

- Nashiruddin Akram - 13524090
- Reinsen Silitonga - 13524093
- Arghawisesa Dwinanda Arham - 13524100

## Checklist Spesifikasi

| No  | Poin                                                                                     | Ya  | Tidak |
| --- | ---------------------------------------------------------------------------------------- | --- | ----- |
| 1   | Aplikasi berhasil dikompilasi tanpa kesalahan                                            | ✓   |       |
| 2   | Aplikasi berhasil dijalankan                                                             | ✓   |       |
| 3   | Aplikasi dapat menerima input URL web, pilihan algoritma, CSS selector, dan jumlah hasil | ✓   |       |
| 4   | Aplikasi dapat melakukan scraping terhadap web pada input                                | ✓   |       |
| 5   | Aplikasi dapat menampilkan visualisasi pohon DOM                                         | ✓   |       |
| 6   | Aplikasi dapat menelusuri pohon DOM dan menampilkan hasil penelusuran                    | ✓   |       |
| 7   | Aplikasi dapat menandai jalur tempuh oleh algoritma                                      | ✓   |       |
| 8   | Aplikasi dapat menyimpan jalur yang ditempuh algoritma dalam traversal log               | ✓   |       |
| 9   | [Bonus] Membuat video                                                                    |     | ✓     |
| 10  | [Bonus] Deploy aplikasi                                                                  | ✓   |       |
| 11  | [Bonus] Implementasi animasi pada penelusuran pohon                                      | ✓   |       |
| 12  | [Bonus] Implementasi multithreading                                                      |     | ✓     |
| 13  | [Bonus] Implementasi LCA Binary Lifting                                                  | ✓   |       |

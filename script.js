// Mengambil data dari penyimpanan browser (LocalStorage) atau buat array kosong jika data belum ada
let dataPinjaman = JSON.parse(localStorage.getItem('elit10_db')) || []; 

// Menentukan kata sandi rahasia untuk akses petugas perpustakaan
const PIN_PUSTAKAWAN = "1075LIMA"; 

// Fungsi utama untuk menampilkan data ke dalam tabel HTML
function renderTabel(dataArray = dataPinjaman) {
    // Mengambil elemen tabel berdasarkan ID 'tabelBody'
    const tbody = document.getElementById('tabelBody');
    // Mengosongkan isi tabel sebelum diisi data baru agar tidak tumpuk
    tbody.innerHTML = '';

    // Melakukan perulangan untuk setiap data yang ada di dalam array
    dataArray.forEach((item, index) => {
        // Mengecek apakah status buku sudah dikembalikan (Selesai)
        const isKembali = item.status === "Selesai";
        // Menentukan nama class CSS untuk warna badge status (hijau jika selesai, kuning jika pending)
        const statusClass = isKembali ? "done" : "pending";
        // Menentukan teks status yang akan muncul di layar
        const statusText = isKembali ? "Sudah Kembali" : "Masih Dipinjam";

        // Membuat baris (row) tabel menggunakan template literal
        let row = `<tr>
            <td>${index + 1}</td> <!-- Menampilkan nomor urut -->
            <td>
                <span style="font-size: 12px; color: #5f87bf;">
                    📅 ${item.tanggal}<br>⏰ ${item.jam} <!-- Menampilkan tanggal dan jam otomatis -->
                </span>
            </td>
            <td>
                <strong>${item.nis}</strong><br>${item.nama} <!-- Menampilkan identitas NIS dan Nama -->
            </td>
            <td>
                ${item.judul}<br>
                <small>Durasi: ${item.durasi} Hari</small> <!-- Menampilkan judul buku dan durasi pinjam -->
            </td>
            <td>
                <span class="badge ${statusClass}">${statusText}</span> <!-- Menampilkan label status -->
            </td>
            <td>
                <!-- Menampilkan tombol 'Terima' hanya jika buku belum kembali -->
                ${!isKembali ? `<button class="btn-confirm" onclick="aksiPustakawan('konfirmasi', ${index})">Terima</button>` : ''}
                <!-- Menampilkan tombol 'Hapus' untuk menghapus data -->
                <button class="btn-delete" onclick="aksiPustakawan('hapus', ${index})">Hapus</button>
            </td>
        </tr>`;
        // Memasukkan baris yang sudah dibuat ke dalam elemen tabelBody
        tbody.innerHTML += row;
    });
}

// Fungsi untuk memproses penyimpanan data dari form input
function simpanData() {
    // Mengambil nilai (value) yang diketik user di form input
    const nis = document.getElementById('nisSiswa').value;
    const nama = document.getElementById('namaSiswa').value;
    const judul = document.getElementById('judulBuku').value;
    const durasi = document.getElementById('durasiPinjam').value;

    // Mengecek (Percabangan) apakah ada kolom yang kosong
    if (!nis || !nama || !judul || !durasi) {
        alert("Peringatan: Semua data wajib diisi!"); // Pesan error jika data kosong
        return; // Menghentikan fungsi agar data kosong tidak tersimpan
    }

    // Mengambil data waktu (Tanggal & Jam) dari sistem laptop/HP secara otomatis
    const sekarang = new Date();
    const tgl = sekarang.toLocaleDateString('id-ID'); // Format tanggal Indonesia
    const jam = sekarang.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); // Format jam & menit

    // Membuat objek data baru untuk disimpan
    const entriBaru = {
        nis, nama, judul, durasi,
        tanggal: tgl,
        jam: jam,
        status: "Dipinjam" // Status default saat baru meminjam
    };

    // Memasukkan objek baru ke dalam array utama
    dataPinjaman.push(entriBaru);
    // Menyimpan kembali array terbaru ke LocalStorage (diubah jadi string dulu)
    localStorage.setItem('elit10_db', JSON.stringify(dataPinjaman));
    
    // Membersihkan semua kolom input setelah berhasil simpan
    document.querySelectorAll('input').forEach(el => el.id !== 'searchBar' ? el.value = '' : null);
    
    // Memperbarui tampilan tabel di layar
    renderTabel();
    // Memberikan notifikasi sukses kepada user
    alert("Berhasil: Data peminjaman telah dicatat.");
}

// Fungsi khusus untuk aksi yang memerlukan verifikasi PIN Pustakawan
function aksiPustakawan(tipe, index) {
    // Memunculkan kotak input PIN di layar
    let pinInput = prompt("Verifikasi Pustakawan: Masukkan PIN Anda");

    // Mengecek (Percabangan) apakah PIN yang dimasukkan cocok dengan PIN rahasia
    if (pinInput === PIN_PUSTAKAWAN) {
        // Jika cocok, cek apakah aksinya ingin 'Konfirmasi Kembali'
        if (tipe === 'konfirmasi') {
            dataPinjaman[index].status = "Selesai"; // Mengubah status menjadi Selesai
            alert("Konfirmasi Berhasil: Buku telah diterima kembali.");
        } 
        // Atau jika aksinya ingin 'Hapus Data'
        else if (tipe === 'hapus') {
            // Meminta kepastian sekali lagi sebelum menghapus
            if (confirm("Apakah Anda yakin ingin menghapus permanen data ini?")) {
                dataPinjaman.splice(index, 1); // Menghapus data berdasarkan urutan indexnya
            }
        }
        
        // Update database di LocalStorage setelah ada perubahan data
        localStorage.setItem('elit10_db', JSON.stringify(dataPinjaman));
        // Refresh tabel agar data terbaru muncul
        renderTabel();
    } else {
        // Jika PIN salah, munculkan pesan akses ditolak
        alert("Akses Ditolak: PIN Pustakawan salah!");
    }
}

// Fungsi untuk menyaring (filter) data berdasarkan ketikan di search bar
function cariData() {
    // Mengambil kata kunci pencarian dan mengubahnya jadi huruf kecil semua
    const keyword = document.getElementById('searchBar').value.toLowerCase();
    // Menyaring array: hanya ambil data yang NIS atau Namanya mengandung kata kunci tersebut
    const filter = dataPinjaman.filter(item => 
        item.nis.includes(keyword) || item.nama.toLowerCase().includes(keyword)
    );
    // Menampilkan hasil filter ke tabel
    renderTabel(filter);
}

// Memanggil fungsi render pertama kali saat halaman dibuka agar data lama muncul
renderTabel();
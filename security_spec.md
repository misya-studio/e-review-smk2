# Spesifikasi Keamanan Firestore — E-Review SMK2 IPP Kalteng-1

## 1. Invarian Data
1. **Isolasi Pemilik (PII & Workspace)**: Setiap pengguna hanya dapat membaca, membuat, mengubah, dan menghapus dokumen di bawah `/users/{userId}` miliknya sendiri (`request.auth.uid == userId` dan `email_verified == true`).
2. **Integritas Identitas**: Setiap dokumen `elements`, `groups`, dan `reviews` wajib memiliki `ownerId == request.auth.uid` yang tidak dapat diubah (`immutable`) setelah dibuat.
3. **Batas Ukuran & Tipe**: Semua string memiliki batas panjang (`.size() <= max`), ID dokumen mengikuti regex ketat (`^[a-zA-Z0-9_\-]+$`, `^[A-E]-[0-9]{1,2}$`, `^[A-E]$`), angka skor dibatasi (`maxScore > 0 && maxScore <= 1000`, `estimatedScore >= 0 && estimatedScore <= maxScore`).
4. **Anti Shadow Field**: Semua operasi `create` memvalidasi `hasAll` dan `hasOnly`; semua operasi `update` dibungkus `isValid*` dan membatasi field melalui `diff(existing()).affectedKeys().hasOnly(...)`.
5. **Integritas Waktu**: `createdAt` dan `updatedAt` wajib sama dengan `request.time`.
6. **Immutability Riwayat Review**: Rekaman review di `/users/{userId}/reviews/{reviewId}` bersifat *append-only* (hanya dapat dibuat atau dihapus oleh pemilik, tidak dapat diubah skornya secara manual untuk menjaga keutuhan hasil evaluasi AI).

## 2. Daftar 12 Skenario Serangan ("Dirty Dozen")
1. **Akses Lintas Pengguna (GET Profile)**: Pengguna B mencoba membaca `/users/{uidA}`. → `PERMISSION_DENIED`.
2. **Spoofing Owner ID (CREATE Element)**: Pengguna A mengirim `ownerId: uidB` ke `/users/{uidA}/elements/A-1`. → `PERMISSION_DENIED`.
3. **Shadow Field Injection (CREATE Element)**: Pengguna A menyertakan field tak dikenal `isAdmin: true`. → `PERMISSION_DENIED`.
4. **Email Belum Terverifikasi (WRITE)**: Token memiliki `email_verified: false` saat menulis konfigurasi elemen. → `PERMISSION_DENIED`.
5. **Resource Poisoning ID (CREATE)**: Membuat dokumen elemen dengan ID panjang acak `A-99999999...`. → `PERMISSION_DENIED`.
6. **Overflow Kriteria (UPDATE Element)**: Mengirim string `criteria` > 5000 karakter. → `PERMISSION_DENIED`.
7. **Manipulasi Skor Maksimal (UPDATE Element)**: Mengirim `maxScore: -5` atau `maxScore: 5000`. → `PERMISSION_DENIED`.
8. **Mutasi ownerId (UPDATE Element)**: Mengubah `ownerId` pada dokumen yang sudah ada. → `PERMISSION_DENIED`.
9. **Manipulasi Timestamp (CREATE Review)**: Mengirim `createdAt` statis dari klien alih-alih `request.time`. → `PERMISSION_DENIED`.
10. **Manipulasi Hasil Review AI (UPDATE Review)**: Mencoba mengubah `estimatedScore` pada dokumen review yang sudah tersimpan. → `PERMISSION_DENIED`.
11. **Array Tanpa Batas (CREATE Review)**: Mengirim `criteriaBreakdown` dengan 500 elemen. → `PERMISSION_DENIED`.
12. **List Tanpa Filter Pemilik**: Pengguna B menjalankan `list` pada `/users/{uidA}/elements`. → `PERMISSION_DENIED`.

## 3. Audit Red Team (Checklist)
- Shadow Update Test: Lolos via `keys().hasOnly(...)` & `affectedKeys().hasOnly(...)`.
- Email Spoofing Test: Lolos via `isVerifiedUser()` yang memeriksa `request.auth.token.email_verified == true`.
- PII Blanket Test: Lolos; `/users/{userId}` hanya dapat dibaca saat `isOwner(userId)`.
- Query Trust Test: Lolos; setiap `allow list` secara eksplisit memeriksa `userId == request.auth.uid` dan `resource.data.ownerId == request.auth.uid`.
- Value Poisoning Test: Lolos; setiap `allow update` dimulai dengan helper validasi `isValid*(incoming())`.

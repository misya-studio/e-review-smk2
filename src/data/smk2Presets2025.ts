import type { ScoringRubricRow } from '../types/smk2.ts';

export interface Smk2Preset2025 {
  title: string;
  criteria: string;
  maxScore: number;
  scoringRubric: ScoringRubricRow[];
}

/**
 * Official 97-element SMK2 criteria, scoring weights (2025), and Nilai Max DJK
 * extracted directly from "kriteria dan penilaian smk2.pdf" (pages 1-7)
 * and "nilai max.pdf" (pages 1-3, total = 100: A=10, B=10, C=10, D=60, E=10).
 * Note: Nilai Elemen = (Bobot / Skala Maksimal) * Skor Maksimal Elemen.
 */
export const SMK2_PRESETS_2025: Record<string, Smk2Preset2025> = {
  "A-1-a": {
    "title": "Strategi Badan Usaha yang sesuai dengan Ketentuan Peraturan Perundang-undangan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nVisi/Misi\nTerkait K2\nPenetapan oleh PJBU\nDokumentasi\nPublikasi Internal\nPublikasi Eksternal",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "1",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 2 s.d. 3 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 4 kriteria penilaian"
      },
      {
        "weight": "9",
        "description": "Terdapat bukti yang menunjukkan 5 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-1-b": {
    "title": "Menguraikan visi, misi, dan tujuan Badan Usaha terkait Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nProgram kerja\nProgram kerja mendukung penerapan K2\nKontrak kinerja/KPI PJBU",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-1-c": {
    "title": "Mewujudkan komitmen untuk mendorong keterlibatan pekerja dalam penerapan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nSOP Keselamatan/tanggap darurat\nSosialisasi Implementasi K2 internal\nKomitmen Zero Accident/Loss Time Injury\nPenghargaan & sanksi safety awareness\nMendorong Inovasi/improvement pekerja di bidang K2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "8",
        "description": "Terdapat bukti yang menunjukkan 4 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-2-a": {
    "title": "Mendukung strategi manajemen",
    "criteria": "Kriteria penilaian memuat:\nKerangka kerja jangka pendek tahunan\nKerangka kerja jangka menengah 5 tahunan\nKerangka kerja jangka panjang diatas 5 tahun",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-2-b": {
    "title": "Mendukung tujuan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nKerangka kerja jangka pendek tahunan\nKerangka kerja jangka menengah 5 tahunan\nKerangka kerja jangka panjang diatas 5 tahun",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-2-c": {
    "title": "Memenuhi persyaratan umum K2 (Instalasi Penyediaan TL) dan ketentuan SNI (Instalasi Pemanfaatan TL & peralatan)",
    "criteria": "Uraian elemen: Memenuhi persyaratan umum Keselamatan Ketenagalistrikan untuk Instalasi Penyediaan Tenaga Listrik dan memenuhi ketentuan SNI sesuai dengan peraturan perundang-undangan di bidang ketenagalistrikan untuk Instalasi Pemanfaatan Tenaga Listrik dan peralatan dan pemanfaat tenaga listrik\nA. Instalasi Penyediaan TL memenuhi:\nIUPTLU/IUPLTS\nGrid code/distr code\nDokumen SLO\nDokumen SKTTK\nB. Instalasi Pemanfaatan TL memenuhi:\nSNI\nPUIL\nDokumen SLO\nDokumen SKTTK",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-2-d": {
    "title": "Memenuhi ketentuan pedoman penerapan SMK2",
    "criteria": "Kriteria penilaian memuat:\nDokumen/maklumat K2\nProsedur atau Manual SMK2",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-3-a": {
    "title": "Bersifat dinamis dan dapat ditinjau ulang secara berkala",
    "criteria": "Kriteria penilaian memuat:\nProses bisnis penerapan SMK2",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-3-b": {
    "title": "Sesuai dengan strategi perubahan Badan Usaha dan ketentuan peraturan perundang- undangan",
    "criteria": "Kriteria penilaian memuat:\nProses bisnis SMK2 yang meliputi : pihak yang\nberkepentingan, input, proses/mekanisme dan output",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-4-a": {
    "title": "Sistem dokumentasi memuat tugas dan tindakan yang diperlukan untuk mewujudkan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nSurat Tugas\nDokumen Kertas Kerja (KK) dan Intruksi Kerja (IK) sesuai\ndengan kegiatan\nFlow chart",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-4-b": {
    "title": "Sistem dokumentasi memuat pembagian tanggung jawab dan kewenangan untuk mewujudkan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nDokumen pembagian tugas dan penaggung jawab\nkegiatan",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-4-c": {
    "title": "Sistem dokumentasi memuat sistem pendukung dan jangka waktu untuk mewujudkan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nkartu kontrol penyelesaian kegiatan\ndokumen retensi arsip",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-4-d": {
    "title": "Sistem dokumentasi memuat tata cara pengendalian dokumen dan rekaman Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\n1. Prosedur Pengendalian Dokumen\n2. Pengendalian rekaman dan formulir",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-4-e": {
    "title": "Sistem dokumentasi memuat identifikasi dan mitigasi risiko",
    "criteria": "Kriteria penilaian memuat: Dokumen identifikasi dan\nmitigasi risiko",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-4-f": {
    "title": "Sistem komunikasi memuat disosialisasikan kepada seluruh pekerja bidang ketenagalistrikan, tamu, Badan Usaha jasa penunjang ketenagalistrikan, pemasok, dan/atau pelanggan",
    "criteria": "Kriteria penilaian memuat:\nMedia penyampaian informasi disosialisasikan melalui:\n1. Media komunikasi penyampaian informasi yang\ndisosialisasikan melalui :\nMedia Elektronik Perusahaan, Media Cetak, Softcopy",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "A-4-g": {
    "title": "Sistem komunikasi memuat melibatkan pemangku kepentingan dalam penyusunan",
    "criteria": "Kriteria penilaian memuat:\nPedoman Buku komunikasi tenaga listrik yang berisi:",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      }
    ]
  },
  "A-4-h": {
    "title": "Sistem komunikasi memuat mengatur penyampaian informasi mengenai penerapan",
    "criteria": "Kriteria penilaian memuat:\nMedia komunikasi penyampaian informasi yang",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      }
    ]
  },
  "B-1-a": {
    "title": "Memiliki PJBU",
    "criteria": "Kriteria penilaian memuat:\nSurat Keputusan yang memuat struktur organisasi SMK2\ndan ditandatangi oleh PJBU\nSurat Penugasan PJBU/PJK2/teknisi/tanggap darurat\nSOP masing-masing jenjang jabatan\nIK dan KK masing-masing jabatan\nDaftar jumlah PJBU/PJK2/teknisi Keselamatan/tim\ntanggap darurat yang sesuai",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "8",
        "description": "Terdapat bukti yang menunjukkan 4 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-1-b": {
    "title": "Memiliki PJK2",
    "criteria": "Kriteria penilaian memuat:\n1. Surat Keputusan yang memuat struktur organisasi\nSMK2 dan ditandatangi oleh PJBU\n2. Surat Penugasan PJBU/PJK2/teknisi/tanggap darurat\n3. SOP masing-masing jenjang jabatan\n4. IK dan KK masing-masing jabatan\n5. terdapat serkom masing-masing jabatan yang sesuai\ndan masih berlaku",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "8",
        "description": "Terdapat bukti yang menunjukkan 4 kriteria penilaian"
      }
    ]
  },
  "B-1-c": {
    "title": "Memiliki teknisi Keselamatan Ketenagalistrikan atau analis Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\n1. terdapat Surat Keputusan yang memuat struktur\norganisasi SMK2 dan ditandatangi oleh PJBU\n2. terdapat Surat Penugasan PJBU/PJK2/teknisi/tanggap\ndarurat\n3. terdapat SOP masing-masing jenjang jabatan\n4. terdapat IK dan KK masing-masing jabatan\n5. terdapat serkom masing-masing jabatan yang sesuai",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "8",
        "description": "Terdapat bukti yang menunjukkan 4 kriteria penilaian"
      }
    ]
  },
  "B-1-d": {
    "title": "Memiliki tim tanggap darurat",
    "criteria": "Kriteria penilaian memuat:\n1. terdapat Surat Keputusan yang memuat struktur\norganisasi SMK2 dan ditandatangi oleh PJBU\n2. terdapat Surat Penugasan PJBU/PJK2/teknisi/tanggap\ndarurat\n3. terdapat SOP masing-masing jenjang jabatan\n4. terdapat IK dan KK masing-masing jabatan\n5. terdapat serkom masing-masing jabatan yang sesuai",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "8",
        "description": "Terdapat bukti yang menunjukkan 4 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-a": {
    "title": "PJBU memiliki kewenangan menetapkan kebijakan terkait penerapan Keselamatan Ketenagalistrikan dalam organisasi",
    "criteria": "Kriteria penilaian memuat:\nterdapat SOP penerapan K2 dalam organisasi\nterdapat SOP yang ditetapkan oleh PJBU\nKebijakan penerapan K2 dituangkan dalam dokumen\ntertulis dan diumumkan pada pamflet, banner dan dapat\ndiakses oleh seluruh pekerja di lingkungan instalasi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "8",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-b": {
    "title": "PJBU memiliki kewenangan menunjuk dan menetapkan PJK2",
    "criteria": "Kriteria penilaian memuat:\n1. terdapat dokumen penetapan PJK2/dokumen SK\npenunjukan PJK2\n2. terdapat SOP penunjukan penetapan PJK2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-c": {
    "title": "PJK2 memiliki tugas melaksanakan kebijakan terkait penerapan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nterdapat SOP pelaksanaan Kebijakan penerapan K2\nterdapat Instruksi Kerja dan Kertas Kerja",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-d": {
    "title": "PJK2 memiliki tugas menyeleksi dan menempatkan personel",
    "criteria": "Kriteria penilaian memuat:\n1. terdapat SOP seleksi\n2. terdapat SOP penempatan pegawai",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-e": {
    "title": "PJK2 memiliki tugas menyelenggarakan dan melaksanakan pendidikan dan pelatihan terkait Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nTerdapat SOP penyelenggaraan dan pelaksanaan\npendidikan dan pelatihan terkait K2\nTerdapat Bukti rencana dan realisasi pelatihan terkait K2",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-f": {
    "title": "PJK2 memiliki tugas menyusun, menetapkan, dan menerapkan komunikasi Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nSOP menyusun, menetapkan, dan menerapkan\nkomunikasi Keselamatan Ketenagalistrikan\nMenyebarluaskan informasi terkait keselamatan",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-g": {
    "title": "PJK2 memiliki tugas mengelola administrasi Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nterdapat penugasan mengelola administrasi Keselamatan\nKetenagalistrikan\nterdapat SOP pengelolaan administrasi Keselamatan\nKetenagalistrikan\nterdapat Instruksi Kerja pengelolaan administrasi",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "8",
        "description": "Terdapat bukti yang menunjukkan 4 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-h": {
    "title": "PJK2 memiliki tugas menyusun, menerapkan, dan mendokumentasikan partisipasi, konsultasi, motivasi, dan kesadaran penerapan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nSOP tugas penyusunan administrasi Keselamatan\nKetenagalistrikan\nSOP Penerapan, dokumentasi partisipasi, konsultansi,\nmotivasi dan kesadaran penerapan K2",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "B-2-i": {
    "title": "PJK2 memiliki tugas mengumpulkan dan menganalisis data serta mencatat rincian dari setiap kejadian yang terkait penerapan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nSOP pengumpulan data dan pencatatan rincian setiap\nkejadian yang terkait penerapan K2\nSOP analisis data\nKertas Kerja Pengumpulan Data dan pencatatan rincian",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-1-a": {
    "title": "Inventarisasi dan daftar pemenuhan ketentuan peraturan perundang-undangan & persyaratan lain (lokal, nasional, regional, internasional)",
    "criteria": "Uraian elemen: Pemilik Instalasi Tenaga Listrik harus menginventarisasi dan membuat daftar yang menjelaskan telah dipenuhi dan dipatuhinya ketentuan peraturan perundang-undangan dan persyaratan lain yang terkait di tingkat lokal, nasional, regional, dan internasional\nKriteria penilaian memuat:\nForm Identifikasi & Evaluasi Peraturan Perundang-undangan dan Persyaratan Lainnya (--> Dokumen\nCompliance of Regulations Inventory)",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-2-a": {
    "title": "Identifikasi potensi bahaya, penilaian, dan pengendalian risiko",
    "criteria": "Kriteria penilaian memuat:\n1. SOP/IK identifikasi bahaya, penilaian dan pengendalian\nrisiko terkait penerapan SMK2\n2. Form Identifikasi Aspek-Dampak Lingkungan dan",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-2-b": {
    "title": "Perbandingan penerapan Keselamatan Ketenagalistrikan dengan Badan Usaha ketenagalistrikan lain dan/atau sektor lain yang lebih baik",
    "criteria": "Kriteria penilaian memuat:\nLaporan/Notulen/Dokumen Lesson Learned Hasil dari\nKunjungan ke BU Lain terhadap Studi Banding Penerapan\nK2/menjadi lokasi studi banding dari Badan Usaha Lain (--> Dokumen Laporan Studi Banding disertai\ndokumentasi/bahan paparan untuk unit yang dijadikan\nobjek benchmarking)",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-2-c": {
    "title": "Peninjauan sebab akibat kejadian yang membahayakan",
    "criteria": "Kriteria penilaian memuat:\nRekapitulasi Hazard/Insiden/Fatality/Loss Time",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-2-d": {
    "title": "Kompensasi dan gangguan serta hasil penilaian sebelumnya yang berkaitan dengan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\n1. Dokumen Realisasi Gangguan dalam Setahun;\n2. Dokumen Kompensasi atas Gangguan yang Terjadi\ndalam Setahun;",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-2-e": {
    "title": "Penilaian efisiensi dan efektivitas sumber daya yang disediakan",
    "criteria": "Kriteria penilaian memuat:\n1. dokumen susunan organisasi SMK2 disertai dengan\nruang lingkup tugas masing-masing personil\n2. dokumen efesiensi unit/mesin/man hour analysis /\nanalisis beban Kerja",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-a": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan peraturan perundang-undangan dan persyaratan lainnya yang terkait, hasil",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat peraturan\nperundang-undangan/persyaratan/target kinerja &",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-b": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan skala prioritas berdasarkan tingkat risiko",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat skala prioritas",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-c": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan upaya pengendalian risiko",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat risk register",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-d": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan tersedianya sumber daya",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat resource\nallocation-SDM/Anggaran/dll",
    "maxScore": 0.25,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-e": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan jangka waktu pelaksanaan",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat\ntimeline/milestone program kerja",
    "maxScore": 0.25,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-f": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan permasalahan terkait penerapan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat latar belakang\npermasalahan terkait K2",
    "maxScore": 0.25,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-g": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan hasil kinerja",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat kinerja K2\nsebelumnya",
    "maxScore": 0.25,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-h": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan pengukuran dan indikator pencapaian yang ditetapkan dengan",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat target kinerja\nyang ingin dicapai",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-3-i": {
    "title": "Penyusunan program SMK2 dibuat berdasarkan sistem pertanggungjawaban sesuai dengan fungsi dan tingkat manajemen Badan Usaha",
    "criteria": "Kriteria penilaian memuat:\nDokumen renja program SMK2 memuat tugas &\ntanggung jawab masing-masing personil organisasi SMK2",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-4-a": {
    "title": "Rencana kerja dan anggaran tahunan SMK2 dibuat berdasarkan pemenuhan terhadap peraturan perundang-undangan dan persyaratan lainnya yang terkait",
    "criteria": "Kriteria penilaian memuat:\nDokumen Workplan & Budgeting Tahunan yang\nmendukung Kebijakan Penerapan SMK2",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-4-b": {
    "title": "Rencana kerja dan anggaran tahunan SMK2 dibuat berdasarkan skala prioritas sasaran dan program SMK2",
    "criteria": "Kriteria penilaian memuat:\nDokumen Workplan & Budgeting Tahunan yang terinci\nSesuai Skala Prioritas (Low, Medium, High)",
    "maxScore": 0.5,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "C-4-c": {
    "title": "Rencana kerja dan anggaran tahunan SMK2 dibuat berdasarkan kebutuhan untuk perbaikan dan peningkatan SMK2 yang berkelanjutan",
    "criteria": "Kriteria penilaian memuat:\nDokumen Workplan & Budgeting Tahunan yang\ncontinuous Improvement-misal: Diklat/Serkom K2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-1-a": {
    "title": "Melaksanakan analisis tingkat kekritisan (criticality level) peralatan",
    "criteria": "Kriteria penilaian memuat:\nPenerapan ISO/IEC 31010 – Risk management – Risk\nassessment techniques atau SOP berbasis risk\nmanagement\nInventarisasi peralatan utama (main equipment) dan\nperalatan pendukung mencakup minimal data pabrikan,\ntahun produksi, tahun operasi\nData Pareto kejadian kerusakan peralatan",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-1-b": {
    "title": "Melaksanakan identifikasi mode kerusakan atau kegagalan operasi peralatan kritis (critical part) Instalasi Tenaga Listrik",
    "criteria": "Kriteria penilaian memuat:\nIdentifikasi kemungkinan paling sering/potensi kegagalan\noperasi paralatan utama (probability)\nIdentifikasi tingkat risiko terkait dampak kegagalan\noperasi peralatan utama dan pendukung (Risk",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-1-c": {
    "title": "Melaksanakan analisis dampak kerusakan atau kegagalan operasi",
    "criteria": "Kriteria penilaian memuat:\nAnalisa dampak kerusakan atau kegagalan operasi\nparalatan utama dan pendukung (impact analysis)",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-1-d": {
    "title": "Melaksanakan penentuan prioritas pelaksanaan pemeliharaan peralatan",
    "criteria": "Kriteria penilaian memuat:\nPengelompokan peralatan berdasarkan kriteria/skala\nprioritas untuk pemeliharaan/penggantian\nKeputusan pelaksanaan pemeliharaan/penggantian\nperalatan",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-1-e": {
    "title": "Melaksanakan perencanaan pemeliharaan peralatan dengan bantuan decision support system",
    "criteria": "Kriteria penilaian memuat:\nRencana pemeliharaan periodik yang sudah\nterdokumentasi\nTersedia/didukung sistem informasi DSS",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-1-f": {
    "title": "Melaksanakan pemeliharaan peralatan untuk mengatasi gangguan keandalan operasi Instalasi Tenaga Listrik",
    "criteria": "Kriteria penilaian memuat:\nPersonil pemeliharaan dari internal dan/atau dari\neksternal/Kontrak\nHasil pemeliharaan peralatan 3 tahun terakhir\nPenggantian peralatan 3 tahun terakhir",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-2-a": {
    "title": "Mengidentifikasi pekerjaan yang dilaksanakan oleh pihak ketiga",
    "criteria": "Kriteria penilaian memuat:\nKetentuan perizinan yang harus dipenuhi oleh pihak\nketiga\nKontrak pelaksanaan pekerjaan oleh pihak ketiga\nPersonil pemeliharaan dari internal dan/atau dari\neksternal/Kontrak",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-2-b": {
    "title": "Mendokumentasikan pekerjaan yang dilaksanakan oleh pihak ketiga",
    "criteria": "Kriteria penilaian memuat:\nProgress atau realisasi pelaksanaan pekerjaan oleh pihak\nketiga sesuai kontrak\nPenerimaan/Penolakan hasil pelaksanaan pekerjaan oleh",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-2-c": {
    "title": "Memantau aktivitas yang dilaksanakan pihak ketiga",
    "criteria": "Kriteria penilaian memuat:\nTim pengawas pelaksanaan pekerjaan oleh pihak ketiga\nPemantauan harian/mingguan/bulanan",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-2-d": {
    "title": "Mengomunikasikan potensi risiko bahaya",
    "criteria": "Kriteria penilaian memuat:\nKewajiban pemenuhan keselamatan (K2/K3) yang\ndituangkan dalam kontrak\nSOP pelaksanaan pekerjaan oleh pihak ketiga\nApresiasi atas kepatuhan atau teguran atas\nketidakpatuhan dalam pemenuhan K2/K3",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-2-e": {
    "title": "Melakukan evaluasi terhadap pekerjaan yang dilaksanakan oleh pihak ketiga",
    "criteria": "Kriteria penilaian memuat:\nLaporan periodik (harian/mingguan/bulanan/tahunan)\nevaluasi pelaksanaan pekerjaan oleh pihak ketiga",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-3-a": {
    "title": "Penyusunan rencana kebutuhan sumber daya manusia untuk penerapan SMK2",
    "criteria": "Kriteria penilaian memuat:\nRencana Diklat Pegawai\nTerkait K2\nTerkait SMK2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-3-b": {
    "title": "Identifikasi kompetensi yang dibutuhkan dalam rangka penerapan SMK2",
    "criteria": "Kriteria penilaian memuat:\nData Pegawai\nData Jabatan Pegawai\nData Kebutuhan Kompetensi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-3-c": {
    "title": "Pendidikan dan pelatihan yang terkait Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nJadwal Diklat\nData Peserta Diklat",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      }
    ]
  },
  "D-3-d": {
    "title": "Penyusunan dan penerapan standar operasional prosedur (SOP) Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nDokumen SOP\nBukti Penerapan SOP\nDokumen SOP K2\nBukti Penerapan SOP K2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-4-a": {
    "title": "Penetapan konteks risiko Instalasi Tenaga Listrik",
    "criteria": "Kriteria penilaian memuat:\nPencantuman Resiko Instalasi\nPenetapan Resiko Instlasi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-4-b": {
    "title": "Identifikasi dan klasifikasi risiko dalam pengelolaan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nIdentifikasi Resiko\nIdentifikasi Resiko Pengelolaan K2\nKlasifikasi Resiko Pengelolaan K2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-4-c": {
    "title": "Analisis dan penilaian tingkat risiko",
    "criteria": "Kriteria penilaian memuat:\nAnalisa Resiko\nAnalisa Resiko Pengelolaan K2\nPenilaian Resiko Pengelolaan K2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-4-d": {
    "title": "Mitigasi pengendalian risiko",
    "criteria": "Kriteria penilaian memuat:\nMitigasi Resiko\nMitigasi Resiko Pengelolaan K2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-4-e": {
    "title": "Evaluasi dan perbaikan pengelolaan Keselamatan Ketenagalistrikan secara berkala",
    "criteria": "Kriteria penilaian memuat:\nEvaluasi Pengelolaan K2 berkala\nPerbaikan Pengelolaan K2 berkala",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-5-a": {
    "title": "Menyusun prosedur penanggulangan kondisi darurat yang mempertimbangkan analisis atau hasil identifikasi risiko yang terkait penerapan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\n1. Prosedur dalam kondisi darurat\n2. Pembentukan Tim Manajemen Tanggap Darurat\n3. Tupoksi Tim Manajemen Tanggap Darurat",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-5-b": {
    "title": "Mengidentifikasi potensi gangguan pada peralatan kritis yang dapat mengganggu keandalan operasi atau menyebabkan kerusakan yang membahayakan",
    "criteria": "Kriteria penilaian memuat:\nIdentifikasi peralatan kritis\nIdentifikasi potensi gangguan akibat peralatan kritis\nIdentifikasi Resiko Pengelolaan K2\nKlasifikasi Resiko Pengelolaan K2\nLaporan harian hasil pemeriksaan/pemantauan peralatan\nkritis\nDokumen rencana penggantian peralatan kritis",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 4 kriteria penilaian"
      },
      {
        "weight": "9",
        "description": "Terdapat bukti yang menunjukkan 5 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-5-c": {
    "title": "Menjalin kerja sama dengan pihak lain yang terkait untuk tindakan yang paling sesuai apabila terjadi kondisi darurat",
    "criteria": "Kriteria penilaian memuat:\n1. Data pihak lain yang bekerja sama\n2. MoU Resiko Pengelolaan K2/Perjanjian kerja sama\nResiko Pengelolaan K2\n3. Terdapat Kontak stakeholder emergency seperti :\na. Kepolisian",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-5-d": {
    "title": "Melakukan investigasi apabila terjadi kegagalan atau kecelakaan",
    "criteria": "Kriteria penilaian memuat:\nProsedur pelaksanaan investigasi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      }
    ]
  },
  "D-5-e": {
    "title": "Membuat laporan tertulis apabila terjadi kegagalan atau kecelakaan",
    "criteria": "Kriteria penilaian memuat:\nProsedur pembuatan laporan",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      }
    ]
  },
  "D-6-a": {
    "title": "Melakukan kajian dan identifikasi risiko sebelum perubahan ditetapkan",
    "criteria": "Kriteria penilaian memuat:\nLaporan hasil kajian risiko\nLaporan hasil identifikasi risiko",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      }
    ]
  },
  "D-6-b": {
    "title": "Melakukan revisi struktur organisasi dan tugas",
    "criteria": "Kriteria penilaian memuat:\nMenyusun urgensi revisi struktur organisasi\nMenyusun konsep tim/organisasi pengelola SMK2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      }
    ]
  },
  "D-6-c": {
    "title": "Melakukan revisi kebijakan manajemen aset, strategi, tujuan, dan rencana",
    "criteria": "Kriteria penilaian memuat:\nMenyusun urgensi revisi kebijakan manajemen aset,\nstrategi, tujuan, dan rencana",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-6-d": {
    "title": "Melakukan revisi proses dan prosedur manajemen aset",
    "criteria": "Kriteria penilaian memuat:\nMenyusun urgensi revisi proses dan prosedur manajemen\naset",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-6-e": {
    "title": "Pemutakhiran aset, sistem, atau teknologi",
    "criteria": "Kriteria penilaian memuat:\nInventarisasi aset, sistem, atau teknologi\nRencana pemuktahiran aset, sistem, atau teknologi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-6-f": {
    "title": "Identifikasi stakeholder",
    "criteria": "Kriteria penilaian memuat:\nInventarisasi stakeholder",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-7-a": {
    "title": "Kelayakan informasi harus disahkan oleh manajemen sebelum diterapkan",
    "criteria": "Kriteria penilaian memuat:\nData atau Dokumen Informasi\nProsedur evaluasi/pemeliharaan informasi\nJenis/sistem informasi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "9",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      }
    ]
  },
  "D-7-b": {
    "title": "Informasi harus dipelihara dan dikaji secara berkala atau dapat direvisi",
    "criteria": "Kriteria penilaian memuat:\n1. Data atau Dokumen Informasi\n2. Prosedur pengelolaan dan pemeliharaan informasi\n3. Prosedur penarikan/penghapusan informasi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "4",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "6",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      }
    ]
  },
  "D-7-c": {
    "title": "Informasi yang sudah tidak digunakan harus ditarik",
    "criteria": "Kriteria penilaian memuat:\n1. Prosedur Pemusnahan dokumen / sejenisnya\n2. Data atau Dokumen Informasi yang sudah tidak\ndigunakan",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-7-d": {
    "title": "Penyimpanan informasi harus dikelola untuk kumpulan pengetahuan",
    "criteria": "Kriteria penilaian memuat:\nData atau Dokumen Informasi yang disimpan\nJenis/sistem pengamanan/penyimpanan data informasi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-7-e": {
    "title": "Informasi harus tersimpan dalam bentuk elektronik sehingga dapat dibuka kembali jika diperlukan",
    "criteria": "Kriteria penilaian memuat:\nData atau Dokumen Informasi yang disimpan\nJenis/sistem pengamanan/penyimpanan data informasi",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-8-a": {
    "title": "Penerapan SMK2 pada seluruh siklus proses organisasi yang meliputi kegiatan operasi, pemeliharaan, pengujian, penggunaan, serta pemindahan dan pembuangan aset",
    "criteria": "Kriteria penilaian memuat:\nPedoman/SOP SMK2\nSOP Pengoperasian/Pemeliharan/Pengujian/pengelolaan\naset",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-8-b": {
    "title": "Pemilik Instalasi Tenaga Listrik harus yakin bahwa peralatan dan fasilitas dipelihara secara baik dan dikalibrasi",
    "criteria": "Kriteria penilaian memuat:\nSOP pemeliharaan peralatan/fasilitas\nRencana dan realisasi kalibrasi peralatan/fasilitas\nAgenda/jadwal pemeliharaan rutin/terencana\nSDM pemeliharan",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "9",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-8-c": {
    "title": "Pemilik Instalasi Tenaga Listrik harus membangun dan menjaga proses dan prosedur penerapan SMK2 agar sesuai rencana dan fungsinya",
    "criteria": "Kriteria penilaian memuat:\nSosialisasi penerapan SMK2\nRencana, Tujuan dan realisasi SMK2\nSOP Pengawasan penerapan SMK2\nSDM Pengawas SMK2",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "3",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-8-d": {
    "title": "SMK2 harus dapat terpantau dan terukur unjuk kerja atau kondisinya",
    "criteria": "Kriteria penilaian memuat:\nSOP SMK2\nMitigasi SMK2",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      }
    ]
  },
  "D-9-a": {
    "title": "Melaksanakan ketentuan yang diatur dalam Persyaratan Umum Keselamatan Ketenagalistrikan dan SNI sesuai dengan peraturan perundang-undangan di bidang ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nA. Instalasi Penyediaan TL memenuhi:\nIUPTLU/IUPLTS\nGrid code/distr code\nDokumen SLO\nDokumen SKTTK\nB. Instalasi Pemanfaatan TL memenuhi:\nSNI\nPUIL\nDokumen SLO\nDokumen SKTTK\nCat: Persyaratan IUJPTL/SKTTK berlaku bagi vendor/pihak\nketiga",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "9",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-9-b": {
    "title": "Melaksanakan ketentuan yang diatur dalam pedoman penerapan Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nDokumen K2/maklumat",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "D-10-a": {
    "title": "Melaksanakan dokumentasi pelaksanaan SMK2",
    "criteria": "Kriteria penilaian memuat:\nDokumen/Laporan Pelaksanaan SMK2",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      }
    ]
  },
  "E-1-a": {
    "title": "Pencapaian Sasaran, Target, dan Program SMK2",
    "criteria": "Kriteria penilaian memuat:\nProgram kerja\nTerkait K2\nKontrak kinerja/KPI PJBU\nRealisasi KPI",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "E-2-a": {
    "title": "Kepatuhan terhadap Ketentuan Peraturan Perundang-undangan dan Persyaratan Lainnya",
    "criteria": "Kriteria penilaian memuat:\nDokumen Compliance of Regulations Inventory",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "E-3-a": {
    "title": "Kejadian Kecelakaan, Kejadian Berbahaya, Kegagalan Operasi dan/atau Gangguan yang Berdampak pada Masyarakat",
    "criteria": "Kriteria penilaian memuat:\nDokumentasi Kronologis Kejadian Khusus\nDokumentasi Dampak Kejadian Khusus\nDokumentasi Tindak Lanjut Pasca Kejadian Khusus\nDokumentasi Improvement Mitigasi Kejadian Khusus di",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "E-4-a": {
    "title": "Pengelolaan Administrasi Keselamatan Ketenagalistrikan",
    "criteria": "Kriteria penilaian memuat:\nKlasifikasi Dokumen K2 dan SMK2\nPengarsipan Dokumen K2 dan SMK2\nPengarsipan Digital Dokumen K2 dan SMK2",
    "maxScore": 2,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  },
  "E-5-a": {
    "title": "Audit Penerapan SMK2",
    "criteria": "Kriteria penilaian memuat:\nLaporan/Dokumen Audit Penerapan SMK2\nEvaluasi KPI periodik bulanan atau triwulan atau semester\nLaporan/Dokumen Tindak Lanjut Pasca Audit Penerapan",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      }
    ]
  },
  "E-6-a": {
    "title": "Dokumentasi dan Tindak Lanjut Ketidaksesuaian",
    "criteria": "Kriteria penilaian memuat:\nIdentifikasi ketidaksesuaian penerapan SMK2\nAction Program/Tindak Lanjut terhadap Ketidaksesuaian\nPenerapan SMK2\nTarget Action Program/Tindak Lanjut terhadap\nKetidaksesuaian Penerapan SMK2\nMonitoring Capaian Action Program/Tindak Lanjut\nterhadap Ketidaksesuaian Penerapan SMK2",
    "maxScore": 1,
    "scoringRubric": [
      {
        "weight": "0",
        "description": "Tidak ada bukti yang menunjukkan kriteria penilaian"
      },
      {
        "weight": "2",
        "description": "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
      },
      {
        "weight": "5",
        "description": "Terdapat bukti yang menunjukkan 2 kriteria penilaian"
      },
      {
        "weight": "7",
        "description": "Terdapat bukti yang menunjukkan 3 kriteria penilaian"
      },
      {
        "weight": "10",
        "description": "Terdapat bukti yang menunjukkan seluruh kriteria penilaian"
      }
    ]
  }
};

---
title: "NovelOS: Menggambar dengan Pen di Dalam Studio"
date: "27 Nov 2026"
category: "Atelier — Visual Craft"
category_class: "cat-atelier"
description: "Rencana fitur gambar pen di dalam NovelOS: jalur art ketiga HAND_DRAWN, di samping MOCK dan AI."
excerpt: "Rencana fitur gambar pen di dalam NovelOS: jalur art ketiga HAND_DRAWN, di samping MOCK dan AI."
meta:
  - "27 Nov 2026"
  - "5 menit baca"
  - "Feature Plan"
evolution: "Versi awal — 27 Nov 2026. Rencana fitur; belum dibangun. Pandangan dapat berubah; revisi akan dicatat di sini beserta alasannya. Tulisan lama tidak dihapus — ia adalah jejak bagaimana pemikiran ini berevolusi."
---

Panel-panel NovelOS hari ini masih berupa gradient prosedural — mock. Provider gambar AI belum terverifikasi live, dan konsistensi karakter berstatus UNPROVEN: muka Kael bisa berubah-ubah antar frame. Saya sendiri menggambar potret pena; jadi pertanyaannya bukan “kapan AI-nya jadi”, melainkan “kenapa tidak saya gambar saja panelnya?”

## 01 / Panel yang masih kosong

NovelOS punya dua jalur art: MOCK (gradient, $0.00) dan AI (Gemini/OpenRouter, opt-in, belum live). Keduanya tidak menyelesaikan masalah yang sama: mock bukan gambar sungguhan, dan AI belum bisa dipercaya menjaga satu wajah tetap sama di dua belas panel. Sementara itu, alat gambarnya sudah ada di tangan saya — pena.

## 02 / Tiga jalur art

Fitur gambar menambah jalur ketiga: HAND_DRAWN. Tuan membuka satu panel, menggambar dengan pen, menyimpan — dan gambar itu menjadi art panel tersebut, dengan biaya $0.00. Keyframe yang digambar tangan tidak akan berubah mukanya, karena yang menggambar adalah orang yang sama.

Ini membuat aplikasi berguna penuh bahkan sebelum provider AI jalan: satu episode bisa selesai hanya dengan tangan dan narasi.

## 03 / Cara kerja

Di tab Storyboard, tiap panel punya tombol “Gambar”. Kanvas terbuka penuh layar mengikuti ukuran panel — v1 800x1600 (9:16). Toolbar-nya sederhana: kuas, penghapus, warna, ukuran, opacity, undo, redo, simpan.

Stylus didukung penuh: tekanan mengatur ketebalan goresan, kemiringan ikut terbaca, dan telapak tangan diabaikan saat pen terdeteksi. Gambar yang disimpan tercatat sebagai versi art baru panel itu; saat export PDF/PNG, yang tercetak adalah gambar tangan — bukan gradient. Dialog dan narasi tetap digambar di atasnya, tidak dibakar ke art. Dan seperti edit naskah, mengedit gambar membatalkan approval lama: episode harus disetujui ulang sebelum export.

## 04 / Yang dibangun dulu, yang menyusul

MVP (P0): satu layer, kuas + penghapus, warna/ukuran/opacity, undo/redo, simpan-muat, dan integrasi export. Perkiraan 2–3 hari kerja fokus.

P1: multi-layer, tekanan dan kemiringan stylus penuh, zoom dan pan dua jari, stabilizer garis, eyedropper, dan impor gambar referensi sebagai layer bawah.

P2: blend mode, mode simetri untuk wajah dan pose, rekaman timelapse goresan, dan kuas tekstur.

Yang tidak dibuat: bukan clone penuh Ibis Paint. Tidak ada filter AI, tidak ada sinkronisasi cloud, tidak ada impor PSD, dan tidak ada animasi di dalam kanvas — animasi tetap jalur Veo/Flow/aplikasi Gemini.

## 05 / Yang jujur saja belum ada !!

Ini masih rencana. Belum ada satu baris kode kanvas pun yang ditulis, belum ada stylus yang dites, dan performa dengan ratusan goresan belum terbukti di HP. Empat keputusan masih terbuka: apakah jari boleh menggambar atau hanya pen; apakah multi-layer masuk MVP atau menunggu P1; resolusi kanvas v2; dan kapan impor referensi masuk. Jawaban atas empat itu menentukan isi MVP.

> Konsistensi bukan soal mesin yang lebih pintar — kadang soal tangan yang menggambar sendiri.

Rencana teknis lengkapnya (struktur data, integrasi pipeline, risiko, dan estimasi) tersimpan sebagai catatan kerja; tulisan ini adalah versi editorialnya. Lihat komponennya langsung: [NovelOS Studio Showcase](../novelos-showcase.html) — Dashboard, Cast Bible, dan Settings, tanpa bagian produksi.

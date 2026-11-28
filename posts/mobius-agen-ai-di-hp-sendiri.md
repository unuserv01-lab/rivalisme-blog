---
title: "MOBIUS: Agen AI di HP Sendiri"
date: "25 Nov 2026"
category: "Laboratory — Engineering"
category_class: "cat-lab"
description: "Dua hari membangun personal AI operating layer untuk hackathon Firebase #BuildHybridAI."
excerpt: "Dua hari membangun personal AI operating layer untuk hackathon Firebase #BuildHybridAI."
meta:
  - "25 Nov 2026"
  - "4 menit baca"
  - "Build Log"
evolution: "Versi awal — 26 Nov 2026. Pandangan dapat berubah; revisi akan dicatat di sini beserta alasannya. Tulisan lama tidak dihapus — ia adalah jejak bagaimana pemikiran ini berevolusi."
---

Setiap aplikasi sekarang punya AI sendiri. Tapi tidak ada satu pun yang saling bicara — dan setiap jawaban yang kita dapat itu sifatnya sewaan: data keluar dari HP, dihitung per permintaan, dan berhenti begitu tidak ada internet. MOBIUS adalah taruhan sebaliknya: agen yang tinggal di HP yang sudah kita miliki.

Saya membangunnya untuk hackathon Firebase #BuildHybridAI, 23 November 2026. Idenya sederhana: HP adalah pusat kendali — memory, izin, dan konteks tinggal di perangkat. AI on-device adalah default; cloud adalah kecerdasan pinjaman, dipakai hanya bila perlu dan bila diizinkan. Bubble yang melayang di layar itu hanya pintu masuk.

## 01 / Dua hari, delapan versi

Dalam dua hari MOBIUS sampai ke v7.8: bubble dan chat, planning loop yang menunjukkan langkah kerjanya, skill deterministik berbasis JSON, ActionGate yang menolak mentah-mentah aplikasi sensitif seperti mobile banking, memory dengan TTL, dan fallback OpenRouter bila cloud Google habis kuota. Kuota gratis Gemini waktu itu habis di tengah jalan — 20 request sehari — dan itu justru membuktikan kenapa arsitekturnya begini: tugas sepele tidak boleh menghabiskan kecerdasan semahal tugas berat.

## 02 / Satu bug yang menjelaskan segalanya

Auto-scroll tidak pernah jalan di HP saya. Saya kira logikanya yang salah, sampai audit ChatGPT menemukan penyebab sebenarnya: file konfigurasi AccessibilityService tidak mencantumkan `canPerformGestures`, jadi Android menolak semua gesture yang dikirim aplikasi. Satu baris XML. Semua perbaikan auto-scroll sebelumnya dibangun di atas jalur yang memang ditolak sistem. v7.8 memperbaikinya, plus satu hal yang sama pentingnya: `launchApp` sekarang memverifikasi — aplikasi benar-benar terlihat di layar — bukan sekadar "tidak crash".

## 03 / Yang jujur saja belum terbukti !!

Cloud sudah terbukti jalan live, dan routing log di aplikasi adalah buktinya: setiap jawaban tercatat mesin mana yang menjawab dan kenapa. Tapi on-device Nano belum pernah jalan di perangkat nyata — HP saya tidak punya AICore, dan laptop belum dites. Kodenya lengkap, buktinya belum ada. Demo hackathon nanti akan jujur soal ini: yang ditunjukkan adalah arsitekturnya, bukan klaim yang tidak bisa dibuktikan.

> AI boleh menentukan bagaimana menyelesaikan masalah, tetapi eksekutor harus bekerja berdasarkan kontrak yang bisa diuji.

Itu prinsip yang saya pegang dari audit itu. MOBIUS bukan chatbot yang bisa membaca layar — dia runtime agen pribadi: memahami tujuan, tahu kemampuan perangkat, menyusun prosedur, menjalankan secara deterministik, memverifikasi hasil, dan menyimpan kemampuan untuk dipakai lagi.

Demo video dan pengiriman Devpost menyusul sebelum 1 Desember. Repositorinya publik: [mobius-android](https://github.com/unuserv01-lab/mobius-android) dan [mobius-extension](https://github.com/unuserv01-lab/mobius-extension).

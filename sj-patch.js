/* sj-patch.js (11 Des 2026) untuk POS Meuble Murah Cilacap
   Dipasang SETELAH script utama di index.html, satu baris sebelum penutup body.

   Isi:
   1) Surat jalan baru: watermark logo + nama toko + nomor nota (beda tiap nota), barcode SJ-<nota>,
      tanda ASLI / CETAK ULANG, dicetak oleh siapa dan kapan.
   2) Cetak surat jalan = status otomatis "Dalam perjalanan" (nama driver wajib terisi), masuk log aktivitas.
   3) Tanda terima (foto + nama penerima) = status otomatis "Terkirim".
   4) Cek surat jalan (scan kamera atau ketik nomor): scan barcode SJ langsung membuka nota.
      Nomor tidak terdaftar / nota dibatalkan tetap menampilkan peringatan.
   5) Tombol "+ Varian" di kartu barang dan peringatan kalau nama + varian sudah ada.
   6) Jadwal kirim tidak boleh sebelum hari ini.
*/
(function () {
  'use strict';

  var need = ['suratJalan', 'renderShip', 'openBukti', 'openShip', 'shipNota', 'doScan', 'card', 'openAdd',
    'nextCode', 'saleById', 'api', 'done', 'esc', 'toast', 'ev', 'fd', 'fw', 'nowStr', 'td0', 'loadLib',
    'shrink', 'setD', 'applyLocal', 'save', 'find', 'gkey', 'satuanOf', 'notaFind', 'can', 'openScan',
    'showNota', 'stopScan'];
  for (var n = 0; n < need.length; n++) {
    if (typeof window[need[n]] !== 'function') {
      console.warn('sj-patch: fungsi "' + need[n] + '" tidak ditemukan, patch tidak dipasang');
      return;
    }
  }
  function $(i) { return document.getElementById(i); }

  /* ---------- 1) Surat jalan ---------- */
  function wm(s) {
    var a = String(TOKO.nama || '').toUpperCase(),
      b = 'SJ ' + s.nota + (s.jadwal ? ' \u00b7 ' + fd(s.jadwal) : '');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="320" height="230">'
      + '<g transform="rotate(-28 160 115)" font-family="Arial,Helvetica,sans-serif" text-anchor="middle">'
      + '<image xlink:href="' + LOGO + '" x="112" y="34" width="96" height="75" opacity=".12"/>'
      + '<text x="160" y="140" font-size="13" font-weight="700" letter-spacing="1.5" fill="#0b2050" fill-opacity=".14">' + esc(a) + '</text>'
      + '<text x="160" y="158" font-size="11" fill="#0b2050" fill-opacity=".14">' + esc(b) + '</text></g></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }

  function sjHTML(s, bc, first) {
    var T = TOKO || {}, me = (D.me && D.me.nama) || S.id,
      rows = (s.items || []).map(function (i, k) {
        return '<tr><td>' + (k + 1) + '</td><td>' + esc(i.nama) + '</td><td style="text-align:center">' + esc(i.qty) + ' ' + esc(satuanOf(i)) + '</td></tr>';
      }).join('');
    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>Surat jalan ' + esc(s.nota) + '</title><style>'
      + '@page{size:A4;margin:12mm}'
      + 'html{-webkit-print-color-adjust:exact;print-color-adjust:exact;background-color:#fff;background-image:' + wm(s) + ';background-size:320px 230px}'
      + 'body{font-family:Arial,sans-serif;max-width:760px;margin:20px auto;padding:0 16px;color:#111}'
      + 'h1{font-size:20px;margin:0}h2{font-size:16px;margin:16px 0 6px}.m{color:#444;font-size:13px}'
      + '.hd{display:flex;gap:12px;align-items:center;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:10px}'
      + '.hd img{width:54px;height:54px;object-fit:contain}.hd .st{flex:1;min-width:0}.hd .bc{text-align:right}.hd .bc svg{max-width:210px;height:auto}'
      + '.tag{display:inline-block;border:2px solid ' + (first ? '#1b7a3d' : '#b3261e') + ';color:' + (first ? '#1b7a3d' : '#b3261e') + ';font-weight:700;font-size:12px;letter-spacing:1px;padding:2px 10px;border-radius:4px;margin-left:8px;vertical-align:middle}'
      + 'table{width:100%;border-collapse:collapse;background:rgba(255,255,255,.55)}td,th{border:1px solid #999;padding:6px 8px;font-size:14px;text-align:left}'
      + '.ttd{display:flex;gap:16px;margin-top:44px}.ttd div{flex:1;text-align:center;font-size:13px}.ttd i{display:block;height:70px;border-bottom:1px solid #111;margin-bottom:6px}'
      + '.ft{margin-top:26px;border-top:1px dashed #888;padding-top:8px;font-size:11px;color:#444}'
      + '.pb{margin:0 0 12px;padding:9px 16px;font-size:15px}@media print{.pb{display:none}}'
      + '</style></head><body>'
      + '<button class="pb" onclick="window.print()">Cetak</button>'
      + '<div class="hd"><img src="' + LOGO + '" alt=""><div class="st"><h1>' + esc(T.nama || '') + '</h1><div class="m">' + esc(T.alamat || '') + (T.telp ? ' &middot; ' + esc(T.telp) : '') + '</div></div>'
      + '<div class="bc">' + (bc || '<b>SJ-' + esc(s.nota) + '</b>') + '</div></div>'
      + '<h2>SURAT JALAN &middot; SJ-' + esc(s.nota) + '<span class="tag">' + (first ? 'ASLI' : 'CETAK ULANG') + '</span></h2>'
      + '<div class="m">Tanggal kirim: <b>' + esc(s.jadwal ? fd(s.jadwal) : '-') + '</b> &middot; Driver: <b>' + esc(s.driver || '-') + '</b></div>'
      + '<div style="margin:10px 0;font-size:15px">Kepada: <b>' + esc(s.pelanggan || '-') + '</b>' + (s.hp ? ' &middot; ' + esc(s.hp) : '') + '<br>Alamat: ' + esc(s.alamat || '-') + '</div>'
      + '<table><thead><tr><th style="width:36px">No</th><th>Barang</th><th style="width:90px">Jumlah</th></tr></thead><tbody>' + rows + '</tbody></table>'
      + '<div class="m" style="margin-top:10px">Mohon periksa barang saat diterima. Keluhan kerusakan atau kekurangan disampaikan saat itu juga.</div>'
      + '<div class="ttd"><div><i></i>Pengirim</div><div><i></i>Penerima<br><span class="m">(nama jelas &amp; tanggal)</span></div><div><i></i>Admin</div></div>'
      + '<div class="ft">Dicetak oleh <b>' + esc(me) + '</b> &middot; ' + esc(fw(nowStr())) + ' &middot; Nota ' + esc(s.nota)
      + '<br>Keaslian dicek di aplikasi POS: menu Pengiriman &rarr; Cek surat jalan (scan barcode di atas). Surat jalan yang tidak terdaftar atau sudah berstatus diterima = tidak berlaku.</div>'
      + '</body></html>';
  }

  window.suratJalan = function (id) {
    var s = saleById(id);
    if (!s) return;
    if (s.batal) { toast('Nota ini sudah dibatalkan'); return; }
    if (s.kirim !== 'Antar') { toast('Nota ini diambil sendiri oleh pelanggan, tidak perlu surat jalan'); return; }
    if (String(s.nota).indexOf('TMP-') === 0) { toast('Nota belum mendapat nomor resmi. Tunggu tersambung ke server, lalu coba lagi.', 4500); return; }
    var first = (!s.sk || s.sk === 'Belum dikirim');
    if (first && !String(s.driver || '').trim()) {
      openShip(id, 'Belum dikirim');
      toast('Isi nama driver dulu, simpan, lalu cetak surat jalan lagi', 5000);
      return;
    }
    var w = window.open('', '_blank');
    if (!w) { toast('Izinkan pop-up untuk mencetak surat jalan'); return; }
    w.document.write('<!doctype html><title>Surat jalan</title><p style="font-family:sans-serif">Menyiapkan surat jalan...</p>');
    loadLib('bc').then(function (okb) {
      var bc = '';
      if (okb && typeof JsBarcode !== 'undefined') {
        try {
          var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          JsBarcode(sv, 'SJ-' + s.nota, { format: 'CODE128', width: 2, height: 44, fontSize: 13, margin: 0, displayValue: true });
          bc = sv.outerHTML;
        } catch (e) { bc = ''; }
      }
      w.document.open();
      w.document.write(sjHTML(s, bc, first));
      w.document.close();
      ev('Cetak surat jalan', 'Nota ' + s.nota + ' \u00b7 ' + (s.pelanggan || '-') + ' \u00b7 driver ' + (s.driver || '-') + (first ? '' : ' (cetak ulang)'));
      if (first) {
        api('ship', { id: id, status: 'Dalam perjalanan' }).then(function (r) {
          done(r, 'Surat jalan dicetak. Status: Dalam perjalanan');
        });
      }
    });
  };

  /* ---------- 2) Alur tombol ---------- */
  var _rs = window.renderShip;
  window.renderShip = function () {
    _rs.apply(this, arguments);
    var el = $('vv');
    if (!el) return;
    Array.prototype.forEach.call(el.querySelectorAll('.sv'), function (card) {
      var p = card.querySelector('button.p[data-i]');
      if (!p) return;
      var id = p.getAttribute('data-i'), st = p.getAttribute('data-s');
      p.removeAttribute('data-i');
      p.removeAttribute('data-s');
      if (st === 'Dalam perjalanan') {            /* kartu "Belum dikirim" */
        p.setAttribute('data-sj', id);
        p.textContent = 'Cetak surat jalan & berangkat';
        var d1 = card.querySelector('button[data-sj]:not(.p)'); if (d1) d1.remove();
        var b1 = card.querySelector('button[data-b]'); if (b1) b1.remove();
      } else if (st === 'Terkirim') {              /* kartu "Dalam perjalanan" */
        p.setAttribute('data-b', id);
        p.textContent = 'Tanda terima (foto)';
        var b2 = card.querySelector('button[data-b]:not(.p)'); if (b2) b2.remove();
        var d2 = card.querySelector('button[data-sj]'); if (d2) d2.textContent = 'Cetak ulang SJ';
      }
    });
  };

  window.shipNota = function (id) {
    var s = saleById(id);
    if (!s) return;
    if (!s.sk || s.sk === 'Belum dikirim') suratJalan(id);
    else if (s.sk === 'Dalam perjalanan') openBukti(id);
    else openShip(id, s.sk);
  };

  var _os = window.openShip;
  window.openShip = function () {            /* pilihan status manual hanya untuk owner */
    _os.apply(this, arguments);
    var seg = $('dshs');
    if (seg) seg.style.display = can('owner') ? '' : 'none';
  };

  /* ---------- 3) Tanda terima = status Terkirim ---------- */
  var tt = document.querySelector('#dbk > b');
  if (tt) tt.textContent = 'Tanda terima (bukti terkirim)';
  $('dbkk').onclick = function () {
    var f = $('dbkf').files[0], b = this, id = BKID;
    if (!f) { $('dbkm').textContent = 'Ambil atau pilih foto tanda terima dulu'; return; }
    b.disabled = true; b.classList.add('ld'); $('dbkm').textContent = 'Mengunggah...';
    function fin() { b.disabled = false; b.classList.remove('ld'); }
    shrink(f, 1000, .72).then(function (u) {
      return api('bukti', { id: id, data: u, penerima: $('dbkn').value.trim() });
    }).then(function (r) {
      if (r.net) { fin(); $('dbkm').textContent = 'Butuh internet untuk mengunggah tanda terima'; return; }
      if (!r.ok) { fin(); $('dbkm').textContent = r.error || 'Gagal menyimpan'; return; }

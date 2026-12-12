#!/usr/bin/env python3
"""Build data.js / data.json untuk Dashboard CPNS 2026 Informatika.

Pakai:  python build_data.py [--xlsx PATH] [--api-json FILE_RESPON_SSCASN.json] [--skip-api] [--bkn FILE_BKN.json]

Langkah:
 1. Baca 'Data formasi' (1.095 baris) + gabung wilayah dari 'Filter wilayah'
    + catatan Samapta/tes fisik per instansi.
 2. Ambil data publik SSCASN SEKALI (atau dari --api-json) untuk mengisi
    total_jurusan_pesaing & daftar_jurusan_lengkap berdasarkan id formasi.
 3. Hitung total_kebutuhan_instansi (SEMUA jurusan) dari API SSCASN, gabungkan dengan
    statistik pelamar/submit resmi BKN (bkn_pelamar_2026_12_11.json) -> instansiStats
    + rasio resmi per instansi (pelamar / total kebutuhan, submit / total kebutuhan).
 4. Fallback aman: bila API gagal / id tak cocok, jumlah jurusan dihitung dari
    kolom 'Pendidikan cocok' di Excel dan ditandai sumber = 'excel'.
"""
import argparse, json, os, sys, urllib.request, urllib.error
import openpyxl

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_XLSX = r"C:\Users\lenov\OpenBot\Shared\Transfers\generated\103700b4-1a0c-4539-808f-8ee392ca1320\Formasi_CPNS_2026_Informatika_revisi_samapta.xlsx"
API_URL = "https://api-rekrutmen.bkn.go.id/portal/api/spf/01a1f6d0-b9de-7098-8ffc-ea929f5ad285"
BKN_JSON = os.path.join(HERE, "bkn_pelamar_2026_12_11.json")
EXPECT = dict(formasi=1095, kebutuhan=4531, instansi=19, instansiBkn=19)
JAWA = {"DKI Jakarta", "Jawa Barat", "Jawa Tengah", "Jawa Timur", "Banten", "Daerah Istimewa Yogyakarta"}
UNKNOWN_PROV = {"Wilayah tidak disebutkan", "Perlu cek lokasi"}


def to_int(v, default=0):
    try:
        return int(float(str(v).replace(",", "").strip()))
    except Exception:
        return default


def s(v):
    return "" if v is None else str(v).strip()


def fetch_api(url, timeout=40):
    """Satu kali request. Kembalikan (payload|None, pesan)."""
    req = urllib.request.Request(url, headers={
        "Origin": "https://sscasn.bkn.go.id",
        "Referer": "https://sscasn.bkn.go.id/",
        "Accept": "application/json",
        "User-Agent": "cpns-dashboard-build/1.0 (personal, single request)",
    })
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8")), "ok"
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "ignore")[:200]
        return None, f"HTTP {e.code}: {body}"
    except Exception as e:  # jaringan, JSON rusak, dll.
        return None, f"{type(e).__name__}: {e}"


def walk_records(obj):
    """Cari semua dict yang punya 'id' dan 'nama_pendidikan' di struktur apa pun."""
    if isinstance(obj, dict):
        if "id" in obj and "nama_pendidikan" in obj:
            yield obj
        for v in obj.values():
            yield from walk_records(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from walk_records(v)


def split_jurusan(txt):
    if isinstance(txt, list):
        items = txt
    else:
        items = str(txt or "").split("|")
    seen, out = set(), []
    for x in items:
        x = s(x)
        if x and x not in seen:
            seen.add(x)
            out.append(x)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--xlsx", default=DEFAULT_XLSX)
    ap.add_argument("--api-json", help="file JSON respons SSCASN yang disimpan manual")
    ap.add_argument("--skip-api", action="store_true")
    ap.add_argument("--bkn", default=BKN_JSON, help="JSON statistik pelamar resmi BKN per instansi")
    a = ap.parse_args()

    wb = openpyxl.load_workbook(a.xlsx, read_only=True, data_only=True)
    data = [r for r in wb["Data formasi"].iter_rows(min_row=7, values_only=True) if r[1]]
    wil = [r for r in wb["Filter wilayah"].iter_rows(min_row=7, values_only=True) if r[3]]
    sam = [r for r in wb["Samapta & tes fisik"].iter_rows(min_row=7, values_only=True) if r[1]]

    # --- wilayah: kunci (instansi, jabatan, pendidikan, lokasi, kebutuhan)
    wmap = {}
    for r in wil:
        wmap[(s(r[3]), s(r[4]), s(r[5]), s(r[8]), to_int(r[7]))] = (s(r[1]), s(r[2]), s(r[16]))
    sam_map = {s(r[1]): dict(samapta=s(r[5]), tesFisik=s(r[6]), catatan=s(r[7]),
                             portal=s(r[8]), jabatanCocok=s(r[4])) for r in sam}

    # --- API SSCASN (sekali saja)
    api_status, api = "dilewati", {}
    if not a.skip_api:
        payload, msg = (None, "")
        if a.api_json:
            try:
                with open(a.api_json, encoding="utf-8") as f:
                    payload, msg = json.load(f), "ok (file lokal)"
            except Exception as e:
                payload, msg = None, f"gagal baca file: {e}"
        else:
            payload, msg = fetch_api(API_URL)
        if payload is not None:
            for rec in walk_records(payload):
                api[s(rec["id"])] = rec
            api_status = f"{msg}; {len(api)} record"
        else:
            api_status = f"GAGAL: {msg}"
    print("Status API SSCASN:", api_status)

    # --- total kebutuhan per instansi (SEMUA jurusan / semua jenis formasi) dari API
    total_keb = {}
    for rec in api.values():
        total_keb[s(rec.get("instansi"))] = total_keb.get(s(rec.get("instansi")), 0) + to_int(rec.get("jumlah"))
    if not total_keb:  # API gagal: pakai hasil build sebelumnya bila ada
        try:
            with open(os.path.join(HERE, "data.json"), encoding="utf-8") as f:
                total_keb = {x["instansi"]: x["totalKebutuhanInstansi"]
                             for x in json.load(f).get("instansiStats", [])}
            if total_keb:
                print("PERINGATAN: total kebutuhan instansi memakai data.json build sebelumnya")
        except Exception:
            pass

    with open(a.bkn, encoding="utf-8") as f:
        bkn = json.load(f)
    bkn_meta, bkn_inst = bkn["metadata"], bkn["instansi"]

    rows, matched = [], 0
    for r in data:
        fid = s(r[1])
        inst, jab, pend, jenis = s(r[2]), s(r[3]), s(r[4]), s(r[5])
        keb, lok = to_int(r[6]), s(r[7])
        prov, kab, dasar = wmap.get((inst, jab, pend, lok, keb), ("Wilayah tidak disebutkan", "", ""))
        if fid in api:
            jur = split_jurusan(api[fid].get("nama_pendidikan"))
            sumber = "sscasn"
            matched += 1
        else:
            jur = split_jurusan(pend.replace(";", "|"))
            sumber = "excel"
        n = len(jur)
        kategori = "Khusus TI" if n <= 2 else ("Semi-Lintas" if n <= 5 else "Lintas Umum")
        if prov in JAWA:
            zona = "Jawa"
        elif prov in UNKNOWN_PROV or not prov:
            zona = "Tidak diketahui"
        else:
            zona = "Luar Jawa"
        sm = sam_map.get(inst, {})
        tk = total_keb.get(inst, 0)
        bk = bkn_inst.get(inst)
        rows.append(dict(
            id=fid, instansi=inst, jabatan=jab, pendidikan=pend, jenis=jenis, kebutuhan=keb,
            lokasi=lok, usiaMin=to_int(r[8]), usiaMax=to_int(r[9]),
            gajiMin=to_int(r[10]), gajiMax=to_int(r[11]),
            tugas=s(r[12]), dokumen=[d.strip() for d in s(r[13]).split(";") if d.strip()],
            provinsi=prov, kabkota=kab, dasarWilayah=dasar, zona=zona,
            totalJurusanPesaing=n, daftarJurusanLengkap=jur, kategori=kategori, sumberJurusan=sumber,
            samapta=sm.get("samapta", ""), tesFisik=sm.get("tesFisik", ""),
            catatanSamapta=sm.get("catatan", ""), portalInstansi=sm.get("portal", ""),
            linkSscasn="https://sscasn.bkn.go.id/",
            totalKebutuhanInstansi=tk,
            pelamarBkn=bk["pelamar"] if bk else None,
            submitBkn=bk["submit"] if bk else None,
            rasioInstansiPelamar=round(bk["pelamar"] / tk, 4) if bk and tk else None,
            rasioInstansiSubmit=round(bk["submit"] / tk, 4) if bk and tk else None,
        ))

    inst_stats, matched_bkn = [], 0
    for nama in sorted({x["instansi"] for x in rows}):
        mine = [x for x in rows if x["instansi"] == nama]
        bk, tk = bkn_inst.get(nama), total_keb.get(nama, 0)
        if bk and tk:
            matched_bkn += 1
        inst_stats.append(dict(
            instansi=nama,
            pelamarBkn=bk["pelamar"] if bk else None,
            submitBkn=bk["submit"] if bk else None,
            totalKebutuhanInstansi=tk,
            rasioInstansiPelamar=round(bk["pelamar"] / tk, 4) if bk and tk else None,
            rasioInstansiSubmit=round(bk["submit"] / tk, 4) if bk and tk else None,
            formasiTI=len(mine),
            kebutuhanTI=sum(x["kebutuhan"] for x in mine),
            khususTI=sum(1 for x in mine if x["kategori"] == "Khusus TI"),
            semiLintas=sum(1 for x in mine if x["kategori"] == "Semi-Lintas"),
            lintasUmum=sum(1 for x in mine if x["kategori"] == "Lintas Umum"),
        ))

    stats = dict(formasi=len(rows), kebutuhan=sum(x["kebutuhan"] for x in rows),
                 instansi=len({x["instansi"] for x in rows}),
                 enrichApi=matched, fallbackExcel=len(rows) - matched, statusApi=api_status,
                 instansiBkn=matched_bkn)
    meta = dict(stats, sumberData="SSCASN BKN snapshot 9 Desember 2026",
                dibuat="build_data.py", totalKebutuhanSemuaInstansi=sum(total_keb.values()),
                bkn=dict(sumber=bkn_meta.get("sumber"), snapshot=bkn_meta.get("tanggal_snapshot"),
                         labelTanggal=bkn_meta.get("label_tanggal"),
                         batasPendaftaran=bkn_meta.get("batas_pendaftaran"),
                         nasional=bkn_meta.get("nasional"), catatan=bkn_meta.get("catatan")))
    out = dict(meta=meta, instansiStats=inst_stats, rows=rows)
    with open(os.path.join(HERE, "data.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)
    with open(os.path.join(HERE, "data.js"), "w", encoding="utf-8") as f:
        f.write("window.CPNS_DATA = ")
        json.dump(out, f, ensure_ascii=True)  # ASCII murni: aman di semua OS/browser
        f.write(";\n")
    print(json.dumps(stats, ensure_ascii=False, indent=2))
    ok = all(stats[k] == v for k, v in EXPECT.items())
    print("Validasi 1.095 formasi / 4.531 kebutuhan / 19 instansi / 19 cocok BKN:", "LULUS" if ok else "TIDAK SESUAI")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()


#!/usr/bin/env python3
"""Helper validasi dan pembaruan harian untuk public/bkn-stats.json.

Penggunaan:
    python update_bkn_stats.py --validate
    python update_bkn_stats.py --apply patch_2026_12_12.json
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from copy import deepcopy
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
DEFAULT_STATS_PATH = ROOT / "public" / "bkn-stats.json"
DEFAULT_DATA_PATH = ROOT / "public" / "data.json"

ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
BULAN_SHORT = [
    "",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
]
BULAN_LONG = [
    "",
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
]

EXPECTED_INSTANSI = [
    "Badan Gizi Nasional",
    "Badan Intelijen Negara",
    "Badan Pengawasan Keuangan dan Pembangunan",
    "Badan Pusat Statistik",
    "Kejaksaan Republik Indonesia",
    "Kementerian Hak Asasi Manusia",
    "Kementerian Hukum",
    "Kementerian Imigrasi dan Pemasyarakatan",
    "Kementerian Kehutanan",
    "Kementerian Kelautan dan Perikanan",
    "Kementerian Kependudukan Dan Pembangunan Keluarga/Badan Kependudukan Dan Keluarga Berencana Nasional",
    "Kementerian Keuangan",
    "Kementerian Koperasi",
    "Kementerian Luar Negeri",
    "Kementerian Pendidikan Dasar dan Menengah",
    "Kementerian Pendidikan Tinggi, Sains, dan Teknologi",
    "Kementerian Pertanian",
    "Kepolisian Negara",
    "Mahkamah Agung RI",
]


def load_expected_instansi() -> list[str]:
    if DEFAULT_DATA_PATH.exists():
        try:
            data = json.loads(DEFAULT_DATA_PATH.read_text(encoding="utf-8"))
            names = sorted(s["instansi"] for s in data.get("instansiStats", []) if s.get("instansi"))
            if len(names) == 19:
                return names
        except Exception:
            pass
    return list(EXPECTED_INSTANSI)


def is_pos_int(val: Any) -> bool:
    return isinstance(val, int) and not isinstance(val, bool) and val > 0


def is_nonneg_int(val: Any) -> bool:
    return isinstance(val, int) and not isinstance(val, bool) and val >= 0


def format_short_label(iso_date: str) -> str:
    y, m, d = (int(x) for x in iso_date[:10].split("-"))
    return f"{d} {BULAN_SHORT[m]}"


def format_long_label(iso_date: str) -> str:
    y, m, d = (int(x) for x in iso_date[:10].split("-"))
    return f"{d} {BULAN_LONG[m]} {y}"


def validate_stats(payload: dict[str, Any], expected_instansi: list[str]) -> list[str]:
    errors: list[str] = []

    if not isinstance(payload, dict):
        return ["Root JSON harus berupa objek."]

    meta = payload.get("metadata")
    if not isinstance(meta, dict):
        errors.append("metadata tidak ditemukan atau bukan objek.")
    else:
        for key in ("sumber", "tanggalSnapshot", "labelTanggal", "batasPendaftaran"):
            if not isinstance(meta.get(key), str) or not meta[key].strip():
                errors.append(f"metadata.{key} wajib berupa string tidak kosong.")

        snap_date = str(meta.get("tanggalSnapshot", ""))[:10]
        if not ISO_DATE_RE.match(snap_date):
            errors.append(f"metadata.tanggalSnapshot harus diawali YYYY-MM-DD (dapat: {meta.get('tanggalSnapshot')!r}).")

        nas = meta.get("nasional")
        if not isinstance(nas, dict):
            errors.append("metadata.nasional wajib berupa objek.")
        else:
            for key in ("totalInstansiPusat", "totalPelamar", "totalSubmit"):
                if not is_pos_int(nas.get(key)):
                    errors.append(f"metadata.nasional.{key} harus integer > 0.")
            if not is_nonneg_int(nas.get("belumSubmit")):
                errors.append("metadata.nasional.belumSubmit harus integer >= 0.")
            if is_pos_int(nas.get("totalPelamar")) and is_pos_int(nas.get("totalSubmit")):
                if nas["totalSubmit"] > nas["totalPelamar"]:
                    errors.append("metadata.nasional.totalSubmit tidak boleh melebihi totalPelamar.")

    instansi = payload.get("instansi")
    if not isinstance(instansi, dict):
        errors.append("instansi tidak ditemukan atau bukan objek.")
    else:
        expected_set = set(expected_instansi)
        actual_set = set(instansi.keys())
        missing = sorted(expected_set - actual_set)
        extra = sorted(actual_set - expected_set)
        if missing:
            errors.append(f"Instansi belum lengkap ({len(actual_set)}/{len(expected_set)}); hilang: {missing}")
        if extra:
            errors.append(f"Instansi tidak dikenal di luar daftar 19 instansi: {extra}")

        for name in expected_instansi:
            entry = instansi.get(name)
            if not isinstance(entry, dict):
                continue
            for field in ("pelamar", "submit", "totalKebutuhanInstansi"):
                if not is_pos_int(entry.get(field)):
                    errors.append(f"instansi['{name}'].{field} harus integer > 0.")
            if is_pos_int(entry.get("pelamar")) and is_pos_int(entry.get("submit")):
                if entry["submit"] > entry["pelamar"]:
                    errors.append(f"instansi['{name}'].submit tidak boleh melebihi pelamar.")
            upd = entry.get("updatedAt")
            if not isinstance(upd, str) or not ISO_DATE_RE.match(upd):
                errors.append(f"instansi['{name}'].updatedAt harus format YYYY-MM-DD (dapat: {upd!r}).")

    history = payload.get("history")
    if not isinstance(history, list) or len(history) == 0:
        errors.append("history wajib berupa array non-kosong.")
    else:
        prev_date = ""
        for idx, item in enumerate(history):
            if not isinstance(item, dict):
                errors.append(f"history[{idx}] harus objek.")
                continue
            tgl = item.get("tanggal")
            if not isinstance(tgl, str) or not ISO_DATE_RE.match(tgl):
                errors.append(f"history[{idx}].tanggal harus YYYY-MM-DD (dapat: {tgl!r}).")
            else:
                if prev_date and tgl <= prev_date:
                    errors.append(f"history tidak terurut naik atau duplikat pada {tgl} (sebelumnya {prev_date}).")
                prev_date = tgl

            if not isinstance(item.get("label"), str) or not item["label"].strip():
                errors.append(f"history[{idx}].label wajib string tidak kosong.")

            h_nas = item.get("nasional")
            if not isinstance(h_nas, dict) or not is_pos_int(h_nas.get("pelamar")) or not is_pos_int(h_nas.get("submit")):
                errors.append(f"history[{idx}].nasional harus memiliki pelamar & submit integer > 0.")
            elif h_nas["submit"] > h_nas["pelamar"]:
                errors.append(f"history[{idx}].nasional.submit melebihi pelamar.")

            h_inst = item.get("instansi")
            if not isinstance(h_inst, dict) or len(h_inst) == 0:
                errors.append(f"history[{idx}].instansi harus objek non-kosong.")
            else:
                for name, vals in h_inst.items():
                    if name not in expected_instansi:
                        errors.append(f"history[{idx}].instansi memuat instansi tidak dikenal: {name}")
                    if not isinstance(vals, dict) or not is_pos_int(vals.get("pelamar")) or not is_pos_int(vals.get("submit")):
                        errors.append(f"history[{idx}].instansi['{name}'] harus memiliki pelamar & submit integer > 0.")
                    elif vals["submit"] > vals["pelamar"]:
                        errors.append(f"history[{idx}].instansi['{name}'].submit melebihi pelamar.")

        # Consistency check with latest snapshot
        if isinstance(meta, dict) and isinstance(instansi, dict) and isinstance(history[-1], dict):
            latest = history[-1]
            snap_date = str(meta.get("tanggalSnapshot", ""))[:10]
            if latest.get("tanggal") != snap_date:
                errors.append(
                    f"Tanggal history terakhir ({latest.get('tanggal')}) tidak cocok dengan metadata.tanggalSnapshot ({snap_date})."
                )
            nas = meta.get("nasional", {})
            h_nas = latest.get("nasional", {})
            if isinstance(nas, dict) and isinstance(h_nas, dict):
                if h_nas.get("pelamar") != nas.get("totalPelamar") or h_nas.get("submit") != nas.get("totalSubmit"):
                    errors.append("Angka nasional pada history terakhir tidak konsisten dengan metadata.nasional.")
            h_inst = latest.get("instansi", {})
            if isinstance(h_inst, dict):
                for name, entry in instansi.items():
                    if isinstance(entry, dict) and entry.get("updatedAt") == snap_date:
                        hv = h_inst.get(name)
                        if not isinstance(hv, dict) or hv.get("pelamar") != entry.get("pelamar") or hv.get("submit") != entry.get("submit"):
                            errors.append(f"Angka instansi['{name}'] pada history terakhir tidak konsisten dengan instansi saat ini.")

    return errors


def apply_patch(
    stats: dict[str, Any],
    patch: dict[str, Any],
    expected_instansi: list[str],
) -> tuple[dict[str, Any], list[str], list[str]]:
    updated = deepcopy(stats)
    expected_set = set(expected_instansi)

    raw_ts = patch.get("tanggalSnapshot") or patch.get("tanggal_snapshot") or patch.get("tanggal")
    if not isinstance(raw_ts, str) or not ISO_DATE_RE.match(raw_ts[:10]):
        raise ValueError("Patch harus menyertakan 'tanggal' atau 'tanggalSnapshot' berformat YYYY-MM-DD.")
    patch_date = raw_ts[:10]

    meta = updated["metadata"]
    cur_date = str(meta.get("tanggalSnapshot", ""))[:10]
    is_latest = patch_date >= cur_date

    # Update instansi map (preserve old updatedAt for instansi not in patch)
    patch_inst = patch.get("instansi", {})
    if not isinstance(patch_inst, dict):
        raise ValueError("patch.instansi harus berupa objek.")

    updated_names: list[str] = []
    preserved_names: list[str] = []

    for name in patch_inst:
        if name not in expected_set:
            raise ValueError(f"Nama instansi tidak dikenal dalam patch: {name}")

    for name in expected_instansi:
        if name in patch_inst:
            rec = patch_inst[name]
            if not isinstance(rec, dict):
                raise ValueError(f"patch.instansi['{name}'] harus berupa objek.")
            pelamar = int(rec["pelamar"])
            submit = int(rec["submit"])
            target = updated["instansi"][name]
            if is_latest:
                target["pelamar"] = pelamar
                target["submit"] = submit
                if "totalKebutuhanInstansi" in rec and rec["totalKebutuhanInstansi"] is not None:
                    target["totalKebutuhanInstansi"] = int(rec["totalKebutuhanInstansi"])
                target["updatedAt"] = patch_date
            updated_names.append(name)
        else:
            preserved_names.append(name)

    # Nasional update
    patch_nas = patch.get("nasional") or (patch.get("metadata") or {}).get("nasional")
    if isinstance(patch_nas, dict):
        nas_pelamar = int(patch_nas.get("totalPelamar", patch_nas.get("total_pelamar", patch_nas.get("pelamar"))))
        nas_submit = int(patch_nas.get("totalSubmit", patch_nas.get("total_submit", patch_nas.get("submit"))))
        nas_inst_pusat = int(
            patch_nas.get(
                "totalInstansiPusat",
                patch_nas.get("total_instansi_pusat", meta["nasional"]["totalInstansiPusat"]),
            )
        )
        nas_belum = int(
            patch_nas.get(
                "belumSubmit",
                patch_nas.get("belum_submit", max(0, nas_pelamar - nas_submit)),
            )
        )
    else:
        nas_pelamar = meta["nasional"]["totalPelamar"]
        nas_submit = meta["nasional"]["totalSubmit"]
        nas_inst_pusat = meta["nasional"]["totalInstansiPusat"]
        nas_belum = meta["nasional"]["belumSubmit"]

    if is_latest:
        meta["tanggalSnapshot"] = raw_ts
        meta["labelTanggal"] = (
            patch.get("labelTanggal")
            or patch.get("label_tanggal")
            or (patch.get("metadata") or {}).get("labelTanggal")
            or format_long_label(patch_date)
        )
        for key in ("sumber", "batasPendaftaran", "catatan"):
            val = patch.get(key) or (patch.get("metadata") or {}).get(key)
            if isinstance(val, str) and val.strip():
                meta[key] = val.strip()
        meta["nasional"] = {
            "totalInstansiPusat": nas_inst_pusat,
            "totalPelamar": nas_pelamar,
            "totalSubmit": nas_submit,
            "belumSubmit": nas_belum,
        }

    # Build history snapshot for patch_date (idempotent upsert)
    history_inst: dict[str, dict[str, int]] = {}
    for name in expected_instansi:
        if name in patch_inst:
            history_inst[name] = {
                "pelamar": int(patch_inst[name]["pelamar"]),
                "submit": int(patch_inst[name]["submit"]),
            }
        else:
            cur = updated["instansi"][name]
            history_inst[name] = {
                "pelamar": int(cur["pelamar"]),
                "submit": int(cur["submit"]),
            }

    history_entry = {
        "tanggal": patch_date,
        "label": patch.get("label") or format_short_label(patch_date),
        "nasional": {
            "pelamar": nas_pelamar,
            "submit": nas_submit,
        },
        "instansi": history_inst,
    }

    history_by_date = {item["tanggal"]: item for item in updated.get("history", [])}
    history_by_date[patch_date] = history_entry
    updated["history"] = [history_by_date[d] for d in sorted(history_by_date.keys())]

    return updated, updated_names, preserved_names


def main() -> int:
    parser = argparse.ArgumentParser(description="Validasi dan perbarui public/bkn-stats.json.")
    parser.add_argument("--file", type=Path, default=DEFAULT_STATS_PATH, help="Path ke bkn-stats.json")
    parser.add_argument("--validate", action="store_true", help="Validasi struktur dan konsistensi bkn-stats.json")
    parser.add_argument("--apply", type=Path, metavar="PATCH_JSON", help="Terapkan patch pembaruan harian secara idempoten")
    args = parser.parse_args()

    if not args.validate and not args.apply:
        parser.print_help()
        return 1

    if not args.file.exists():
        print(f"ERROR: File tidak ditemukan: {args.file}", file=sys.stderr)
        return 1

    expected_instansi = load_expected_instansi()
    stats = json.loads(args.file.read_text(encoding="utf-8"))

    if args.apply:
        if not args.apply.exists():
            print(f"ERROR: File patch tidak ditemukan: {args.apply}", file=sys.stderr)
            return 1
        patch = json.loads(args.apply.read_text(encoding="utf-8"))
        try:
            merged, updated_names, preserved_names = apply_patch(stats, patch, expected_instansi)
        except Exception as exc:
            print(f"ERROR saat menerapkan patch: {exc}", file=sys.stderr)
            return 1

        errors = validate_stats(merged, expected_instansi)
        if errors:
            print("ERROR: Hasil merge tidak valid, file tidak ditulis:", file=sys.stderr)
            for err in errors:
                print(f"  - {err}", file=sys.stderr)
            return 1

        args.file.write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(
            f"OK: Patch diterapkan ke {args.file.name} "
            f"(diperbarui: {len(updated_names)} instansi, dipertahankan updatedAt lama: {len(preserved_names)} instansi, "
            f"total history: {len(merged['history'])} snapshot)."
        )
        return 0

    errors = validate_stats(stats, expected_instansi)
    if errors:
        print(f"VALIDASI GAGAL ({len(errors)} temuan):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    meta = stats["metadata"]
    nas = meta["nasional"]
    print(
        f"OK: {args.file.name} valid — "
        f"{len(stats['instansi'])}/19 instansi lengkap, "
        f"{len(stats['history'])} snapshot history "
        f"(terbaru: {meta['tanggalSnapshot'][:10]}, "
        f"nasional {nas['totalPelamar']:,} pelamar / {nas['totalSubmit']:,} submit)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

import { fetchWithFallback } from "@/lib/api_fallback";
import type { AgendaStInput, AgendaStItem } from "../types";

let MOCK_AGENDA: AgendaStItem[] = [
  {
    id: "st-1",
    nomor_st: "ST-700/118/2026",
    pkpt_id: null,
    judul_penugasan: "Probity Audit 5 Proyek Strategis",
    objek_pemeriksaan: "5 proyek strategis",
    irban_id: "irban-1",
    tanggal_st: "2026-06-10",
    tanggal_mulai: "2026-06-12",
    tanggal_selesai: "2026-06-28",
    ketua_tim: "Irban I & Irves",
    susunan_tim: [],
    status: "Berjalan",
  },
  {
    id: "st-2",
    nomor_st: "ST-700/112/2026",
    pkpt_id: null,
    judul_penugasan: "Audit Kinerja 10 OPD Prioritas",
    objek_pemeriksaan: "10 OPD",
    irban_id: null,
    tanggal_st: "2026-05-02",
    tanggal_mulai: "2026-05-04",
    tanggal_selesai: "2026-05-22",
    ketua_tim: "Irban I–IV",
    susunan_tim: [],
    status: "Selesai",
  },
  {
    id: "st-3",
    nomor_st: "ST-700/121/2026",
    pkpt_id: null,
    judul_penugasan: "Reviu Laporan Keuangan Semester I",
    objek_pemeriksaan: "Laporan keuangan daerah",
    irban_id: "irban-2",
    tanggal_st: "2026-06-29",
    tanggal_mulai: "2026-07-01",
    tanggal_selesai: "2026-07-15",
    ketua_tim: "Irban II & III",
    susunan_tim: [],
    status: "Diterbitkan",
  },
];

export function listAgendaSt() {
  return fetchWithFallback<AgendaStItem[]>("/agenda-st?limit=200", undefined, () => [
    ...MOCK_AGENDA,
  ]);
}

export function createAgendaSt(input: AgendaStInput) {
  return fetchWithFallback<AgendaStItem>(
    "/agenda-st",
    { method: "POST", body: JSON.stringify(input) },
    () => {
      const item = { ...input, id: `st-${Date.now()}` };
      MOCK_AGENDA = [item, ...MOCK_AGENDA];
      return item;
    },
  );
}

export function updateAgendaSt(id: string, input: AgendaStInput) {
  return fetchWithFallback<AgendaStItem>(
    `/agenda-st/${id}`,
    { method: "PUT", body: JSON.stringify(input) },
    () => {
      const updated = { ...input, id };
      MOCK_AGENDA = MOCK_AGENDA.map((a) => (a.id === id ? updated : a));
      return updated;
    },
  );
}

export function deleteAgendaSt(id: string) {
  return fetchWithFallback<{ id: string; deleted: boolean }>(
    `/agenda-st/${id}`,
    { method: "DELETE" },
    () => {
      MOCK_AGENDA = MOCK_AGENDA.filter((a) => a.id !== id);
      return { id, deleted: true };
    },
  );
}

"use client";

// ============================================================
// DIALOG KELOLA & UNGGAH FOTO PASLON — Smart Pemira Poltek CWE
// Mode: Tambah Paslon Baru, Edit Profil & Visi Misi, serta
// Unggah Foto Peran (BLOB) dengan auto-portrait 3:4 tunggal di server
// (kompresi klien hanya untuk file besar agar aman di bawah limit 4 MB).
// ============================================================
import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Camera, Trash2, Upload, Loader2, Sparkles, Check, AlertCircle } from "lucide-react";
import { textOn } from "@/lib/utils/contrast";

const CLIENT_COMPRESS_THRESHOLD_BYTES = 2 * 1024 * 1024;
const CLIENT_MAX_RAW_BYTES = 20 * 1024 * 1024;
const SERVER_MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export interface CandidateItem {
  id: string;
  category: string;
  studyProgramId?: string | null;
  studyProgramName?: string | null;
  number: number;
  presidentName: string;
  viceName?: string | null;
  secondViceName?: string | null;
  photoLeaderUrl?: string | null;
  photoViceUrl?: string | null;
  photoSecondViceUrl?: string | null;
  vision: string;
  missions: string[];
  photoAccent: string;
  isEmptyBox?: boolean;
}

export interface StudyProgramItem {
  id: string;
  name: string;
}

interface CandidateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidate?: CandidateItem | null; // null = Mode Tambah Baru
  prodis: StudyProgramItem[];
  onSuccess: () => void;
}

type PhotoRole = "leader" | "vice" | "secondVice";

async function readResponsePayload(res: Response): Promise<Record<string, unknown>> {
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    try {
      return (await res.json()) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (res.status === 413) {
    return { message: "Ukuran file terlalu besar (maksimal 4 MB)." };
  }
  return {};
}

/** Kompresi sisi klien hanya untuk foto besar (>2 MB) agar tidak terjadi double-lossy compression */
async function resizeLargeImageForUpload(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const targetWidth = 600;
        const targetHeight = 800;
        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context tidak tersedia"));
          return;
        }

        const imgRatio = img.width / img.height;
        const targetRatio = targetWidth / targetHeight;
        let sWidth = img.width;
        let sHeight = img.height;
        let sx = 0;

        if (imgRatio > targetRatio) {
          sWidth = img.height * targetRatio;
          sx = (img.width - sWidth) / 2;
        } else {
          sHeight = img.width / targetRatio;
        }

        ctx.drawImage(img, sx, 0, sWidth, img.height < sHeight ? img.height : sHeight, 0, 0, targetWidth, targetHeight);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Gagal mengompresi gambar"));
              return;
            }
            resolve(blob);
          },
          "image/webp",
          0.92
        );
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal memuat berkas gambar"));
    };
    img.src = objectUrl;
  });
}

export function CandidateFormDialog({
  open,
  onOpenChange,
  candidate,
  prodis = [],
  onSuccess,
}: CandidateFormDialogProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "photos">("profile");

  // Form Fields
  const [category, setCategory] = useState<string>("PRESMA");
  const [studyProgramId, setStudyProgramId] = useState<string>("TPTP");
  const [number, setNumber] = useState<number>(1);
  const [presidentName, setPresidentName] = useState<string>("");
  const [viceName, setViceName] = useState<string>("");
  const [secondViceName, setSecondViceName] = useState<string>("");
  const [vision, setVision] = useState<string>("");
  const [missionsText, setMissionsText] = useState<string>("");
  const [photoAccent, setPhotoAccent] = useState<string>("#22301F");

  const [saving, setSaving] = useState(false);
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);
  const initializedForRef = useRef<string | null>(null);

  // Photo states
  const [photos, setPhotos] = useState<{
    leader?: string | null;
    vice?: string | null;
    secondVice?: string | null;
  }>({});
  const [uploadingRole, setUploadingRole] = useState<PhotoRole | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<{ role: PhotoRole; title: string } | null>(null);

  // Gunakan activeCandidateId agar paslon yang baru saja dibuat tidak terduplikat bila user kembali ke Tab Profil
  const isEdit = Boolean(activeCandidateId);

  // Sinkronisasi awal saat dialog dibuka atau beralih ke kandidat berbeda (bukan saat refresh parent)
  useEffect(() => {
    if (!open) {
      initializedForRef.current = null;
      return;
    }

    const targetKey = candidate?.id ?? "__NEW__";
    if (initializedForRef.current === targetKey) {
      if (candidate) {
        setPhotos({
          leader: candidate.photoLeaderUrl,
          vice: candidate.photoViceUrl,
          secondVice: candidate.photoSecondViceUrl,
        });
      }
      return;
    }

    initializedForRef.current = targetKey;
    if (candidate) {
      setCategory(candidate.category);
      setStudyProgramId(candidate.studyProgramId || "TPTP");
      setNumber(candidate.number);
      setPresidentName(candidate.presidentName);
      setViceName(candidate.viceName || "");
      setSecondViceName(candidate.secondViceName || "");
      setVision(candidate.vision);
      setMissionsText(candidate.missions?.join("\n") || "");
      setPhotoAccent(/^#[0-9A-Fa-f]{6}$/.test(candidate.photoAccent) ? candidate.photoAccent : "#22301F");
      setActiveCandidateId(candidate.id);
      setPhotos({
        leader: candidate.photoLeaderUrl,
        vice: candidate.photoViceUrl,
        secondVice: candidate.photoSecondViceUrl,
      });
      setActiveTab("profile");
    } else {
      setCategory("PRESMA");
      setStudyProgramId(prodis[0]?.id || "TPTP");
      setNumber(1);
      setPresidentName("");
      setViceName("");
      setSecondViceName("");
      setVision("");
      setMissionsText("");
      setPhotoAccent("#22301F");
      setActiveCandidateId(null);
      setPhotos({});
      setActiveTab("profile");
    }
  }, [candidate, open, prodis]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!presidentName.trim() || presidentName.trim().length < 2) {
      toast.error("Nama calon ketua/presma minimal 2 karakter.");
      return;
    }
    if (!vision.trim() || vision.trim().length < 5) {
      toast.error("Visi paslon minimal 5 karakter.");
      return;
    }
    if (!/^#[0-9A-Fa-f]{6}$/.test(photoAccent)) {
      toast.error("Warna aksen harus berformat hex #RRGGBB.");
      return;
    }

    setSaving(true);
    try {
      const missions = missionsText
        .split("\n")
        .map((m) => m.trim())
        .filter(Boolean);

      const payload = {
        category,
        studyProgramId: category === "HIMA" ? studyProgramId : null,
        number: Number(number),
        presidentName: presidentName.trim(),
        viceName: viceName.trim() || null,
        secondViceName: category === "DPM" ? secondViceName.trim() || null : null,
        vision: vision.trim(),
        missions,
        photoAccent,
      };

      if (activeCandidateId) {
        const res = await fetch(`/api/admin/candidates/${activeCandidateId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await readResponsePayload(res);
        if (!res.ok) throw new Error(String(data.message || "Gagal memperbarui kandidat."));
        toast.success(String(data.message || "Profil paslon berhasil diperbarui."));
        onSuccess();
      } else {
        const res = await fetch("/api/admin/candidates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await readResponsePayload(res);
        if (!res.ok) throw new Error(String(data.message || "Gagal mendaftarkan kandidat."));
        const created = data.candidate as { id?: string } | undefined;
        if (!created?.id) throw new Error("Respons server tidak menyertakan ID paslon.");
        toast.success(String(data.message || "Paslon baru berhasil didaftarkan."));
        setActiveCandidateId(created.id);
        setActiveTab("photos");
        onSuccess();
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan sistem.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoFileChange(role: PhotoRole, file: File) {
    if (!activeCandidateId) {
      toast.error("Simpan profil paslon terlebih dahulu sebelum mengunggah foto.");
      return;
    }

    const mime = (file.type || "").toLowerCase();
    if (mime === "image/svg+xml" || (mime && !mime.startsWith("image/"))) {
      toast.error("Harap pilih berkas foto raster (JPG, PNG, WebP, atau GIF).");
      return;
    }
    if (file.size === 0) {
      toast.error("Berkas gambar kosong.");
      return;
    }
    if (file.size > CLIENT_MAX_RAW_BYTES) {
      toast.error("Ukuran berkas mentah terlalu besar (maksimal 20 MB).");
      return;
    }

    setUploadingRole(role);
    try {
      toast.loading("Mengunggah foto…", { id: `upload-${role}` });
      let uploadPayload: Blob = file;
      let uploadName = file.name || `${role}.webp`;

      if (file.size > CLIENT_COMPRESS_THRESHOLD_BYTES) {
        try {
          uploadPayload = await resizeLargeImageForUpload(file);
          uploadName = `${role}-${Date.now()}.webp`;
        } catch {
          if (file.size > SERVER_MAX_UPLOAD_BYTES) {
            throw new Error("Foto terlalu besar (>4 MB) dan gagal dikompresi otomatis. Coba pilih foto lain.");
          }
        }
      }

      if (uploadPayload.size > SERVER_MAX_UPLOAD_BYTES) {
        throw new Error("Ukuran foto setelah kompresi masih melebihi 4 MB.");
      }

      const formData = new FormData();
      formData.append("role", role);
      formData.append("file", uploadPayload, uploadName);

      const res = await fetch(`/api/admin/candidates/${activeCandidateId}/photo`, {
        method: "POST",
        body: formData,
      });
      const data = await readResponsePayload(res);
      if (!res.ok) throw new Error(String(data.message || "Gagal mengunggah foto."));

      const nextUrl = typeof data.photoUrl === "string" ? data.photoUrl : null;
      setPhotos((prev) => ({ ...prev, [role]: nextUrl }));
      toast.success(String(data.message || "Foto berhasil diunggah!"), { id: `upload-${role}` });
      onSuccess();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunggah foto.", { id: `upload-${role}` });
    } finally {
      setUploadingRole(null);
    }
  }

  async function executeDeletePhoto(target: { role: PhotoRole; title: string }) {
    if (!activeCandidateId) return;

    setUploadingRole(target.role);
    try {
      const res = await fetch(`/api/admin/candidates/${activeCandidateId}/photo?role=${target.role}`, {
        method: "DELETE",
      });
      const data = await readResponsePayload(res);
      if (!res.ok) throw new Error(String(data.message || "Gagal menghapus foto."));

      setPhotos((prev) => ({ ...prev, [target.role]: null }));
      toast.success(String(data.message || `Foto ${target.title} berhasil dihapus.`));
      onSuccess();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus foto.");
    } finally {
      setUploadingRole(null);
    }
  }

  const memberSlots: Array<{ role: PhotoRole; title: string; name: string }> = [
    {
      role: "leader",
      title: category === "DPM" ? "Ketua Umum" : category === "PRESMA" ? "Presma (Ketua)" : "Ketua Hima",
      name: presidentName || "(Nama Belum Diisi)",
    },
    {
      role: "vice",
      title: category === "DPM" ? "Ketua 1" : category === "PRESMA" ? "Wakil Presma" : "Wakil Ketua",
      name: viceName || "(Nama Belum Diisi)",
    },
    ...(category === "DPM"
      ? [
          {
            role: "secondVice" as const,
            title: "Ketua 2 (DPM)",
            name: secondViceName || "(Nama Belum Diisi)",
          },
        ]
      : []),
  ];

  const headerId = activeCandidateId ?? candidate?.id ?? null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl border border-[#1E1B18] bg-[#FAF8F5] p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <span
                className="rounded-full border border-[#1E1B18] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide"
                style={{ background: textOn(photoAccent).surface, color: textOn(photoAccent).text }}
              >
                {category} {category === "HIMA" ? `• ${studyProgramId}` : ""}
              </span>
              <span className="text-[11px] font-bold text-[#554E45]">
                {headerId ? `ID: ${headerId.slice(0, 8)}…` : "Paslon Baru"}
              </span>
            </div>
            <DialogTitle className="font-display text-xl font-extrabold tracking-tight text-[#1E1B18]">
              {isEdit ? `Kelola Paslon #${number} — ${presidentName || candidate?.presidentName || ""}` : "Tambah Pasangan Calon Baru"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#554E45]">
              Kelola identitas, nomor urut, visi-misi, serta foto potret resmi (BLOB) untuk surat suara dan portal publik.
            </DialogDescription>
          </DialogHeader>

          {/* Tab Navigation */}
          <div className="mt-2 flex border-b-2 border-[#1E1B18]">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-2 px-4 py-2 font-display text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22301F] ${
                activeTab === "profile"
                  ? "border-b-2 border-[#1E1B18] bg-[#EAE3D5] text-[#1E1B18]"
                  : "text-[#554E45] hover:text-[#1E1B18]"
              }`}
            >
              Profil & Visi Misi
            </button>
            <button
              type="button"
              onClick={() => {
                if (!activeCandidateId) {
                  toast.error("Simpan profil terlebih dahulu untuk membuka menu unggah foto.");
                  return;
                }
                setActiveTab("photos");
              }}
              className={`flex items-center gap-2 px-4 py-2 font-display text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22301F] ${
                activeTab === "photos"
                  ? "border-b-2 border-[#1E1B18] bg-[#EAE3D5] text-[#1E1B18]"
                  : "text-[#554E45] hover:text-[#1E1B18]"
              }`}
            >
              <Camera className="h-4 w-4" aria-hidden /> Foto Anggota Paslon (BLOB)
              {activeCandidateId && <span className="h-2 w-2 rounded-full bg-[#22301F]" aria-hidden />}
            </button>
          </div>

          {/* TAB 1: PROFIL & VISI MISI */}
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <Label htmlFor="category" className="text-xs font-bold text-[#1E1B18]">Kategori Pemilihan</Label>
                  <select
                    id="category"
                    value={category}
                    disabled={isEdit}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-[8px] border border-[#1E1B18] bg-[#FBF7F0] px-3 py-1.5 text-xs font-bold disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22301F]"
                  >
                    <option value="PRESMA">PRESMA & WAPRESMA (BEM)</option>
                    <option value="DPM">DEWAN PERWAKILAN MAHASISWA (DPM)</option>
                    <option value="HIMA">HIMPUNAN MAHASISWA PRODI (HIMA)</option>
                  </select>
                </div>

                {category === "HIMA" && (
                  <div>
                    <Label htmlFor="studyProgram" className="text-xs font-bold text-[#1E1B18]">Program Studi</Label>
                    <select
                      id="studyProgram"
                      value={studyProgramId}
                      disabled={isEdit}
                      onChange={(e) => setStudyProgramId(e.target.value)}
                      className="mt-1 w-full rounded-[8px] border border-[#1E1B18] bg-[#FBF7F0] px-3 py-1.5 text-xs font-bold disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22301F]"
                    >
                      {(prodis || []).map((p) => (
                        <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <Label htmlFor="number" className="text-xs font-bold text-[#1E1B18]">Nomor Urut</Label>
                  <Input
                    id="number"
                    type="number"
                    min={1}
                    max={99}
                    value={number}
                    onChange={(e) => setNumber(parseInt(e.target.value, 10) || 1)}
                    required
                    className="mt-1 border border-[#1E1B18] bg-[#FBF7F0] font-bold"
                  />
                </div>

                <div>
                  <Label htmlFor="accent" className="text-xs font-bold text-[#1E1B18]">Warna Aksen Kartu</Label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      id="accent"
                      type="color"
                      value={photoAccent}
                      onChange={(e) => setPhotoAccent(e.target.value)}
                      className="h-8 w-10 cursor-pointer rounded border border-[#1E1B18]"
                    />
                    <span className="font-mono text-xs font-bold">{photoAccent}</span>
                  </div>
                </div>
              </div>

              {/* Nama Anggota */}
              <div className="rounded-[10px] border border-[#1E1B18] bg-[#F1EBE0] p-3 space-y-3">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#554E45]">
                  Nama Pasangan Calon (Sesuai KTP / KTM)
                </p>
                <div>
                  <Label htmlFor="presidentName" className="text-xs font-bold text-[#1E1B18]">
                    {category === "DPM" ? "Nama Calon Ketua Umum DPM" : category === "PRESMA" ? "Nama Calon Presma" : "Nama Calon Ketua Hima"} *
                  </Label>
                  <Input
                    id="presidentName"
                    value={presidentName}
                    onChange={(e) => setPresidentName(e.target.value)}
                    placeholder="Contoh: Ahmad Rizki Pratama"
                    required
                    className="mt-1 border border-[#1E1B18] bg-[#FBF7F0] font-bold"
                  />
                </div>

                <div>
                  <Label htmlFor="viceName" className="text-xs font-bold text-[#1E1B18]">
                    {category === "DPM" ? "Nama Calon Ketua 1 DPM" : category === "PRESMA" ? "Nama Calon Wakil Presma" : "Nama Calon Wakil Ketua Hima"}
                  </Label>
                  <Input
                    id="viceName"
                    value={viceName}
                    onChange={(e) => setViceName(e.target.value)}
                    placeholder="Contoh: Siti Rahma Putri (Opsional jika calon tunggal)"
                    className="mt-1 border border-[#1E1B18] bg-[#FBF7F0]"
                  />
                </div>

                {category === "DPM" && (
                  <div>
                    <Label htmlFor="secondViceName" className="text-xs font-bold text-[#1E1B18]">
                      Nama Calon Ketua 2 DPM (Khusus Struktur DPM)
                    </Label>
                    <Input
                      id="secondViceName"
                      value={secondViceName}
                      onChange={(e) => setSecondViceName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="mt-1 border border-[#1E1B18] bg-[#FBF7F0]"
                    />
                  </div>
                )}
              </div>

              {/* Visi & Misi */}
              <div>
                <Label htmlFor="vision" className="text-xs font-bold text-[#1E1B18]">Visi Paslon *</Label>
                <Textarea
                  id="vision"
                  rows={2}
                  value={vision}
                  onChange={(e) => setVision(e.target.value)}
                  placeholder="Tuliskan komitmen visi strategis paslon…"
                  required
                  className="mt-1 border border-[#1E1B18] bg-[#FBF7F0] text-xs"
                />
              </div>

              <div>
                <Label htmlFor="missions" className="text-xs font-bold text-[#1E1B18]">
                  Misi Paslon (Satu butir per baris)
                </Label>
                <Textarea
                  id="missions"
                  rows={3}
                  value={missionsText}
                  onChange={(e) => setMissionsText(e.target.value)}
                  placeholder={"1. Meningkatkan advokasi mahasiswa\n2. Digitalisasi transparansi anggaran IKM\n3. Kolaborasi lintas prodi"}
                  className="mt-1 border border-[#1E1B18] bg-[#FBF7F0] text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="border border-[#1E1B18] font-bold text-xs"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="border border-[#1E1B18] bg-[#22301F] hover:bg-[#14653D] text-white font-bold text-xs"
                >
                  {saving && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden />}
                  {isEdit ? "Simpan Perubahan Profil" : "Daftarkan Paslon & Lanjut Foto"}
                </Button>
              </div>
            </form>
          )}

          {/* TAB 2: UNGGAH FOTO BERBASIS BLOB */}
          {activeTab === "photos" && (
            <div className="mt-4 space-y-4">
              <div className="rounded-[8px] border border-[#1E1B18]/20 bg-[#E5EBF2] p-3 text-xs text-[#2E4A6B] flex items-start gap-2">
                <Sparkles className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
                <div>
                  <p className="font-bold">Foto Portrait Otomatis (3:4):</p>
                  <p className="text-[11px] leading-relaxed text-[#1E1B18]/80">
                    Pilih foto JPG, PNG, WebP, atau GIF (maksimal 4 MB; foto besar akan dirapikan otomatis) — server memotong ke format portrait 3:4 sekali jalan agar ketajaman tetap optimal.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {memberSlots.map((slot) => {
                  const currentPhoto = photos[slot.role];
                  const isUploading = uploadingRole === slot.role;

                  return (
                    <PhotoUploadCard
                      key={slot.role}
                      title={slot.title}
                      name={slot.name}
                      photoUrl={currentPhoto}
                      accent={photoAccent}
                      isUploading={isUploading}
                      onFileSelected={(file) => handlePhotoFileChange(slot.role, file)}
                      onDelete={() => setPhotoToDelete({ role: slot.role, title: slot.title })}
                    />
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-3 border-t-2 border-[#1E1B18]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("profile")}
                  className="border border-[#1E1B18] font-bold text-xs"
                >
                  ← Kembali ke Profil
                </Button>
                <Button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="border border-[#1E1B18] bg-[#1E1B18] text-white hover:bg-[#28362E] font-bold text-xs"
                >
                  Selesai
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Konfirmasi Hapus Foto (AlertDialog — tanpa window.confirm) */}
      <AlertDialog open={Boolean(photoToDelete)} onOpenChange={(v) => !v && setPhotoToDelete(null)}>
        <AlertDialogContent className="border border-[#1E1B18] bg-[#F1EBE0] text-[#1E1B18]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-lg font-extrabold">Hapus Foto Resmi?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-[#554E45]">
              Foto untuk peran <strong>{photoToDelete?.title}</strong> akan dihapus permanen dari basis data dan kembali ke avatar inisial.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border border-[#1E1B18] bg-[#FBF7F0] font-bold">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const target = photoToDelete;
                setPhotoToDelete(null);
                if (target) void executeDeletePhoto(target);
              }}
              className="border border-[#1E1B18] bg-[#A8341F] font-extrabold text-white hover:bg-[#882918]"
            >
              Ya, Hapus Foto
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** Kartu Upload Foto per Anggota Paslon dengan Pratinjau Frame 3:4 */
function PhotoUploadCard({
  title,
  name,
  photoUrl,
  accent,
  isUploading,
  onFileSelected,
  onDelete,
}: {
  title: string;
  name: string;
  photoUrl?: string | null;
  accent: string;
  isUploading: boolean;
  onFileSelected: (file: File) => void;
  onDelete: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initials =
    name
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0] || "")
      .join("")
      .toUpperCase() || "KP";

  return (
    <div className="flex flex-col gap-2 rounded-[10px] border border-[#1E1B18] bg-[#FBF7F0] p-3">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#EAE3D5] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#1E1B18]">
          {title}
        </span>
        {photoUrl ? (
          <span className="flex items-center gap-1 text-[10px] font-bold text-[#22301F]">
            <Check className="h-3 w-3" aria-hidden /> Ada Foto
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[10px] font-bold text-[#554E45]">
            <AlertCircle className="h-3 w-3" aria-hidden /> Avatar
          </span>
        )}
      </div>

      <p className="truncate text-xs font-bold text-[#1E1B18]" title={name}>
        {name}
      </p>

      {/* Frame Foto 3:4 */}
      <div
        className="relative mx-auto w-full max-w-[160px] overflow-hidden rounded-[8px] border border-[#1E1B18]"
        style={{ aspectRatio: "3 / 4", background: textOn(accent).surface }}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`Foto ${name}`}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-2xl font-extrabold" style={{ color: textOn(accent).text }}>
            {initials}
          </div>
        )}

        {isUploading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white backdrop-blur-xs">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
            <span className="mt-1 text-[10px] font-bold">Mengunggah…</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-1 flex gap-1.5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onFileSelected(file);
              e.target.value = "";
            }
          }}
        />

        <Button
          type="button"
          size="sm"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 border border-[#1E1B18] bg-[#F1EBE0] hover:bg-[#EAE3D5] text-[#1E1B18] font-bold text-[11px] h-11"
        >
          <Upload className="mr-1 h-3 w-3" aria-hidden />
          {photoUrl ? "Ganti Foto" : "Unggah Foto"}
        </Button>

        {photoUrl && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isUploading}
            onClick={onDelete}
            title="Hapus foto resmi ini"
            aria-label={`Hapus foto ${title}`}
            className="border border-[#A8341F] text-[#A8341F] hover:bg-[#F7E7E2] h-11 min-w-11 px-2"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}

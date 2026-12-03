'use client';

import React, { useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Trash2, FileArchive } from 'lucide-react';
import { validateUploadFile } from '@/lib/validation';
import { useToast } from '@/components/ui/ToastProvider';

export interface UploadedImageItem {
  url: string;
  alt_text: string;
  sort_order: number;
}

interface ImageUploaderProps {
  images: UploadedImageItem[];
  onChange: (images: UploadedImageItem[]) => void;
  digitalFile?: {
    file_name: string;
    storage_path: string;
    file_size: number;
    mime_type: string;
  } | null;
  onDigitalFileChange?: (
    file: {
      file_name: string;
      storage_path: string;
      file_size: number;
      mime_type: string;
    } | null
  ) => void;
  showDigitalUpload?: boolean;
}

export function ImageUploader({
  images,
  onChange,
  digitalFile,
  onDigitalFileChange,
  showDigitalUpload = false,
}: ImageUploaderProps) {
  const { showToast } = useToast();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploading(true);
    const added: UploadedImageItem[] = [];
    for (const file of files) {
      const err = validateUploadFile(file, 'product-images');
      if (err) {
        showToast(`${file.name}: ${err}`, 'error');
        continue;
      }
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'product-images');
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'อัปโหลดรูปไม่สำเร็จ', 'error');
          continue;
        }
        added.push({
          url: data.publicUrl || data.previewUrl,
          alt_text: file.name.replace(/\.[^.]+$/, ''),
          sort_order: images.length + added.length,
        });
      } catch {
        showToast('เกิดข้อผิดพลาดระหว่างอัปโหลดรูป', 'error');
      }
    }
    setUploading(false);
    if (added.length > 0) {
      onChange([...images, ...added].map((img, i) => ({ ...img, sort_order: i })));
      showToast(`อัปโหลดรูปภาพแล้ว ${added.length} รูป`);
    }
  };

  const handleDigitalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onDigitalFileChange) return;
    const err = validateUploadFile(file, 'product-files');
    if (err) {
      showToast(err, 'error');
      return;
    }
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('bucket', 'product-files');
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'อัปโหลดไฟล์ดิจิทัลไม่สำเร็จ', 'error');
      } else {
        onDigitalFileChange({
          file_name: data.fileName || file.name,
          storage_path: data.path,
          file_size: data.fileSize || file.size,
          mime_type: data.mimeType || file.type,
        });
        showToast(`อัปโหลดไฟล์ดิจิทัล "${file.name}" แล้ว`);
      }
    } catch {
      showToast('เกิดข้อผิดพลาดระหว่างอัปโหลดไฟล์ดิจิทัล', 'error');
    } finally {
      setUploading(false);
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next.map((img, i) => ({ ...img, sort_order: i })));
  };

  const remove = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx).map((img, i) => ({ ...img, sort_order: i })));
  };

  return (
    <div className="space-y-4">
      {/* Drag & Drop Dropzone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          uploadFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
          dragging
            ? 'border-emerald-600 bg-mint-100/80'
            : 'border-mint-300 bg-white/80 hover:border-emerald-500'
        }`}
      >
        <ImagePlus className="mb-2 h-6 w-6 text-emerald-600" />
        <span className="text-xs font-semibold text-ink">
          {uploading ? 'กำลังอัปโหลด...' : 'ลากรูปภาพมาวาง หรือคลิกเลือกหลายรูปพร้อมกัน'}
        </span>
        <span className="mt-0.5 text-[11px] text-ink/60">
          รองรับ JPG, PNG, WebP, SVG (สูงสุด 5MB ต่อรูป)
        </span>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          onChange={(e) => e.target.files && uploadFiles(e.target.files)}
          className="sr-only"
        />
      </label>

      {/* Reorderable Image List */}
      {images.length > 0 && (
        <ul className="space-y-2">
          {images.map((img, idx) => (
            <li
              key={`${img.url.slice(0, 40)}-${idx}`}
              className="flex items-center gap-3 rounded-2xl border border-mint-200 bg-white p-2.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt_text || 'ภาพสินค้า'}
                className="h-14 w-14 shrink-0 rounded-xl bg-mint-100 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-ink">
                  {idx === 0 ? 'ภาพปกหลัก' : `ภาพที่ ${idx + 1}`}
                </p>
                <input
                  type="text"
                  value={img.alt_text}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx] = { ...next[idx], alt_text: e.target.value };
                    onChange(next);
                  }}
                  placeholder="คำอธิบายภาพ (alt text)"
                  className="mt-1 h-7 w-full rounded-lg border border-mint-200 px-2 text-xs"
                />
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  aria-label="เลื่อนขึ้น"
                  className="rounded-lg p-1.5 text-ink/70 hover:bg-mint-100 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === images.length - 1}
                  aria-label="เลื่อนลง"
                  className="rounded-lg p-1.5 text-ink/70 hover:bg-mint-100 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  aria-label="ลบรูปภาพ"
                  className="rounded-lg p-1.5 text-rose-700 hover:bg-blush/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Digital Download File Uploader */}
      {showDigitalUpload && onDigitalFileChange && (
        <div className="rounded-2xl border border-emerald-500/30 bg-mint-100/50 p-4 dark:border-emerald-400/30 dark:bg-[#071D18]/85">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <FileArchive className="h-4 w-4" />
              ไฟล์ดิจิทัลสำหรับดาวน์โหลด (เก็บปลอดภัยบน Cloudflare R2)
            </span>
            {digitalFile && (
              <button
                type="button"
                onClick={() => onDigitalFileChange(null)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/15 hover:underline dark:text-rose-300"
              >
                ลบไฟล์
              </button>
            )}
          </div>
          {digitalFile ? (
            <p className="mt-2 truncate text-xs text-ink">
              ไฟล์ปัจจุบัน: <strong className="text-ink">{digitalFile.file_name}</strong> (
              {Math.round(digitalFile.file_size / 1024)} KB)
            </p>
          ) : (
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/40 bg-white px-3.5 py-2 text-xs font-medium text-emerald-800 transition hover:bg-mint-50 dark:border-emerald-400/40 dark:bg-forest-900 dark:text-mint-100 dark:hover:bg-emerald-800/40">
              <span>เลือกไฟล์ Wallpaper / PDF / ZIP (ไม่เกิน 50MB)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf,application/zip"
                onChange={handleDigitalUpload}
                className="sr-only"
              />
            </label>
          )}
        </div>
      )}
    </div>
  );
}

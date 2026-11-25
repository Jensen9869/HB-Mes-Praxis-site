import React, { useState, useRef, useEffect, useId } from "react";
import {
  Upload,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
} from "lucide-react";
import { mediaApi } from "../../api/media.api";
import { Button } from "../../components/ui/Button";
import { resolveImageUrl } from "../../lib/imageUrl";

export interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  maxSizeBytes?: number; // default 5MB
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  label = "Profile Photo / Imagery",
  hint = "Supports PNG, JPG, or WebP up to 15MB",
  maxSizeBytes = 15 * 1024 * 1024,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(value);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const localPreviewRef = useRef<string | null>(null);
  const lastValueRef = useRef(value);
  const inputId = useId();

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

  const releaseLocalPreview = () => {
    if (localPreviewRef.current) {
      URL.revokeObjectURL(localPreviewRef.current);
      localPreviewRef.current = null;
    }
  };

  useEffect(() => {
    if (value !== lastValueRef.current) {
      lastValueRef.current = value;
      releaseLocalPreview();
      setPreviewUrl(value);
    }
  }, [value]);

  useEffect(() => () => releaseLocalPreview(), []);

  const handleProcessFile = async (file: File) => {
    if (isUploading) return;

    // Validate File Type
    if (!allowedTypes.includes(file.type)) {
      setUploadError(
        "Invalid format. Please upload a PNG, JPG, or WebP image.",
      );
      return;
    }

    // Validate File Size
    if (file.size > maxSizeBytes) {
      setUploadError(
        `File too large. Maximum size is ${(maxSizeBytes / (1024 * 1024)).toFixed(0)}MB.`,
      );
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setUploadProgress(20);

    try {
      // Local preview immediately for responsive UX
      releaseLocalPreview();
      const objectUrl = URL.createObjectURL(file);
      localPreviewRef.current = objectUrl;
      setPreviewUrl(objectUrl);

      setUploadProgress(60);
      const res = await mediaApi.uploadImage(file);
      setUploadProgress(100);

      releaseLocalPreview();
      setPreviewUrl(res.url);
      onChange(res.url);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Image upload failed. Please retry.";
      setUploadError(msg);
      releaseLocalPreview();
      setPreviewUrl(value);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Clearing immediately allows selecting the exact same file again later.
    e.currentTarget.value = "";
    if (file) {
      handleProcessFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(undefined);
    setUploadError(null);
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
          {label}
        </label>
        {previewUrl && !isUploading && (
          <button
            type="button"
            onClick={handleRemove}
            className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
          >
            <X className="w-3 h-3" />
            <span>Remove Image</span>
          </button>
        )}
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-4 transition-all duration-200 ${
          isDragging
            ? "border-[#ea580c] bg-orange-500/5"
            : "border-slate-700 bg-slate-800 hover:border-sky-500 hover:bg-slate-700"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
          id={inputId}
          aria-label="Choose an image file"
          aria-describedby={uploadError ? `${inputId}-error` : undefined}
        />

        {previewUrl ? (
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-700">
              <img
                src={resolveImageUrl(previewUrl)}
                alt="Upload preview"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              {isUploading && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <RefreshCw className="w-5 h-5 text-orange-500 animate-spin" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-2 text-xs">
              <div
                className="flex items-center gap-1.5 text-emerald-400 font-medium"
                role="status"
                aria-live="polite"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Media ready</span>
              </div>
              <p className="text-slate-400 truncate">
                {previewUrl.startsWith("data:")
                  ? "Demo image (not saved after refresh)"
                  : previewUrl}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  icon={<RefreshCw className="w-3 h-3" />}
                >
                  Change Photo
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-600">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div className="space-y-1 text-xs">
              <p className="text-white font-medium">
                Drag and drop image file here, or{" "}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[#ea580c] hover:underline font-semibold"
                >
                  browse files
                </button>
              </p>
              <p className="text-slate-400">{hint}</p>
            </div>
          </div>
        )}

        {/* Upload Progress Bar */}
        {isUploading && (
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-[11px] text-slate-300 font-medium">
              <span>Uploading asset...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#ea580c] transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {uploadError && (
        <div
          id={`${inputId}-error`}
          className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
};

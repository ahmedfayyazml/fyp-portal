"use client";

import { useState } from "react";
import { UploadCloud, File as FileIcon, X, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  onSuccess: (url: string, publicId: string, fileType: "pdf" | "video" | "image" | "doc") => void;
  onError: (msg: string) => void;
}

export function FileUploader({ onSuccess, onError }: FileUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const getResourceType = (file: File) => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    return "raw";
  };

  const getFypFileType = (file: File): "pdf" | "video" | "image" | "doc" => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type === "application/pdf") return "pdf";
    return "doc";
  };

  const handleUpload = async (selectedFile: File) => {
    if (!selectedFile) return;
    
    setFile(selectedFile);
    setIsUploading(true);
    setProgress(0);
    setIsDone(false);

    try {
      // 1. Get Presigned URL
      const res = await fetch("/api/upload", { method: "POST" });
      if (!res.ok) throw new Error("Failed to get upload signature");
      const data = await res.json();

      // 2. Upload directly to Cloudinary
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("api_key", data.api_key);
      formData.append("timestamp", data.timestamp);
      formData.append("signature", data.signature);
      formData.append("folder", data.folder);

      const resourceType = getResourceType(selectedFile);
      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${data.cloud_name}/${resourceType}/upload`;

      const xhr = new XMLHttpRequest();
      
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          setProgress(percentComplete);
        }
      };

      xhr.onload = () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          setIsUploading(false);
          setIsDone(true);
          onSuccess(response.secure_url, response.public_id, getFypFileType(selectedFile));
        } else {
          setIsUploading(false);
          setFile(null);
          onError("Upload failed");
        }
      };

      xhr.onerror = () => {
        setIsUploading(false);
        setFile(null);
        onError("Upload error occurred");
      };

      xhr.open("POST", cloudinaryUrl);
      xhr.send(formData);

    } catch (err: any) {
      setIsUploading(false);
      setFile(null);
      onError(err.message || "Something went wrong");
    }
  };

  return (
    <div className="w-full">
      {!file ? (
        <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl cursor-pointer bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <div className="p-4 bg-blue-100 dark:bg-blue-900/40 rounded-full mb-3 group-hover:scale-110 transition-transform">
              <UploadCloud className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="mb-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
              <span className="font-semibold text-blue-600 dark:text-blue-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">PDF, DOCX, MP4, PNG, JPG (MAX. 100MB)</p>
          </div>
          <input 
            type="file" 
            className="hidden" 
            onChange={(e) => e.target.files && handleUpload(e.target.files[0])} 
            accept=".pdf,.doc,.docx,.mp4,.mov,.png,.jpg,.jpeg"
          />
        </label>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm relative overflow-hidden">
          {/* Progress bar background */}
          {isUploading && (
            <div 
              className="absolute top-0 left-0 bottom-0 bg-blue-50 dark:bg-blue-900/10 z-0 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          )}
          
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                <FileIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[200px] md:max-w-[400px]">
                  {file.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB • {isDone ? "Complete" : isUploading ? `Uploading ${progress}%` : "Pending"}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {isUploading && <Loader2 className="w-5 h-5 animate-spin text-blue-600" />}
              {isDone && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
              {!isUploading && !isDone && (
                <button 
                  onClick={() => setFile(null)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

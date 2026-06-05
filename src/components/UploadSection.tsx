import React, { useState, useRef, useEffect } from 'react';
import { Upload, Clipboard, Image as ImageIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  onImageSelect: (image: string) => void;
  selectedImage: string | null;
  onClear: () => void;
}

export default function UploadSection({ onImageSelect, selectedImage, onClear }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onImageSelect(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handlePaste = (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (const item of items) {
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          if (file) handleFile(file);
        }
      }
    }
  };

  useEffect(() => {
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  return (
    <div className="w-full max-w-xl mx-auto">
      <AnimatePresence mode="wait">
        {!selectedImage ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative aspect-[3/4] border-2 border-dashed rounded-[2.5rem] flex flex-col items-center justify-center cursor-pointer transition-all duration-500
              ${isDragging ? 'border-accent-amber bg-accent-amber/5' : 'border-white/10 hover:border-white/20 bg-white/[0.02]'}
            `}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              className="hidden"
              accept="image/*"
            />
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 group-hover:bg-accent-amber/10 transition-colors">
              <Upload className="w-6 h-6 text-white/20 group-hover:text-accent-amber transition-colors" />
            </div>
            <div className="space-y-1 text-center px-8">
              <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">Select Portrait</p>
              <p className="text-[9px] text-white/20 font-mono uppercase tracking-tighter italic">Drag, Drop, or Paste</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-[2.5rem] overflow-hidden aspect-[3/4] border border-white/10 group shadow-2xl"
          >
            <img 
              src={selectedImage} 
              alt="Original" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/90 rounded-full transition-colors opacity-0 group-hover:opacity-100"
            >
              <X className="w-4 h-4 text-white" />
            </button>
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black px-3 py-2 text-[10px] text-white/40 font-mono">
              SOURCE_IMAGE_LOADED
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

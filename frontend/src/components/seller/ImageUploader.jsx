import React, { useRef, useState } from 'react';
import { FiUpload, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ImageUploader = ({ onUpload, multiple = false, label = 'Upload Image' }) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const validFiles = Array.from(files).filter((f) => validTypes.includes(f.type));

    if (validFiles.length === 0) {
      toast.error('Please upload JPG, PNG or WEBP images only');
      return;
    }

    onUpload?.(multiple ? validFiles : validFiles[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };
  
  return (
    <div
      className="rounded-4 d-flex flex-column align-items-center justify-content-center p-4 text-center"
      style={{
        border: `2px dashed ${dragging ? 'var(--primary)' : 'var(--border)'}`,
        background: dragging ? '#f0f4ff' : '#f8fafc',
        cursor: 'pointer',
        transition: 'all 0.2s',
        minHeight: 130,
      }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <FiImage size={32} style={{ color: 'var(--gray)', marginBottom: 8 }} />
      <p className="fw-semibold mb-1" style={{ fontSize: 14 }}>{label}</p>
      <p className="text-muted mb-0" style={{ fontSize: 12 }}>
        Click or drag & drop — PNG, JPG, WEBP
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="d-none"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
};

export default ImageUploader;

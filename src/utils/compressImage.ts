export interface CompressedImage {
  imageBase64: string;
  mimeType: string;
}

export async function compressImage(file: File): Promise<CompressedImage> {
  const imageUrl = URL.createObjectURL(file);
  const image = new Image();

  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Gambar tidak dapat dibuka.'));
      image.src = imageUrl;
    });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }

  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error('Ukuran gambar tidak valid.');
  }

  const scale = Math.min(1, 1024 / image.naturalWidth);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.');
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error('Gambar gagal dikompresi.'));
        }
      },
      'image/jpeg',
      0.75
    );
  });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gambar hasil kompresi tidak dapat dibaca.'));
      }
    };
    reader.onerror = () => reject(new Error('Gambar hasil kompresi tidak dapat dibaca.'));
    reader.readAsDataURL(blob);
  });

  const separatorIndex = dataUrl.indexOf(',');
  if (separatorIndex === -1) {
    throw new Error('Format gambar hasil kompresi tidak valid.');
  }

  return {
    imageBase64: dataUrl.slice(separatorIndex + 1),
    mimeType: blob.type || 'image/jpeg',
  };
}

const CLOUD_NAME = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;

console.log('Cloudinary Cloud Name:', CLOUD_NAME);
console.log('Cloudinary Upload Preset:', UPLOAD_PRESET);

export async function uploadToCloudinary(file, folder = 'sipede') {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Konfigurasi Cloudinary belum tersedia.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || 'Gagal mengunggah gambar ke Cloudinary.'
    );
  }

  return result.secure_url;
}
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Upload ficheiro para Cloudinary
 * @param {Buffer} fileBuffer - Buffer do ficheiro
 * @param {string} fileName - Nome do ficheiro
 * @param {string} folder - Pasta no Cloudinary (ex: "historicos-dentarios")
 * @returns {Promise<string>} URL do ficheiro
 */
exports.uploadFile = (fileBuffer, fileName, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: 'auto',
        public_id: fileName.split('.')[0]
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
};

/**
 * Eliminar ficheiro do Cloudinary
 * @param {string} publicId - ID público do ficheiro
 */
exports.deleteFile = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Erro ao eliminar ficheiro do Cloudinary:', error);
  }
};

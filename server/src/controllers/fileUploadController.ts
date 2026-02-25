import multer from 'multer';
import { localUpload } from '../services/s3Service';
import { Request, Response, NextFunction } from 'express';
import { handleError, AppError } from '../helpers/error';
import { v4 as uuidv4 } from 'uuid';

// const storage = multer.memoryStorage();

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (_req, file, cb) {
    cb(null, `${uuidv4()}-${file.originalname}.${file.mimetype.split('/').pop()}`);
  },
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // console.log('Receieved File Type', file.mimetype);
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'audio/mpeg', 'audio/wav', 'audio/webm'];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 1000000000 }, // 1GB
});

const uploadFile = async (req: Request, res: Response, next: NextFunction) => {
  // console.log('Files Received in uploadFile', req.files);
  try {
    if (!req.files || !Array.isArray(req.files)) {
      return res.status(400).json({
        status: 'error',
        message: 'No files were uploaded.',
      });
    }

    // const results = await s3Uploadv3(req.files);
    const results = await localUpload(req.files);
    req.body = {
      ...req.body,
      uploadedFiles: results,
    };
    next();
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      status: 'error',
      message: 'An error occurred during the file upload.',
    });
  }
};

const handleMulterError = (error: any, _req: Request, res: Response, next: NextFunction) => {
  if (error instanceof multer.MulterError) {
    let message = 'Error in file upload';
    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File is too large';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'File limit reached';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected File Type';
        break;
    }

    const err = new AppError(400, message, true);
    handleError(err, res);
  } else {
    next(error);
  }
};

export { upload, uploadFile, handleMulterError };

import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';

export default async function uploadFile(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.file) return next(new Error('Файл не загружен'));

    const imagesDir = path.join(process.cwd(), 'images');
    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true });
    }

    const sourcePath = req.file.path as string;
    const finalFilePath = path.join(imagesDir, req.file.filename as string);

    fs.renameSync(sourcePath, finalFilePath);

    return res.json({
      fileName: `/images/${req.file.filename}`,
      originalName: req.file.originalname,
    });
  } catch (err: any) {
    return next(err);
  }
}

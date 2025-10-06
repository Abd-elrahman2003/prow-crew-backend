import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  // لو عندك public_id تقدر تجيب الـ secure_url
  async getSecureUrlByPublicId(publicId: string): Promise<string> {
    return new Promise((resolve, reject) => {
      cloudinary.api.resource(publicId, (err, result) => {
        if (err) return reject(err);
        resolve(result.secure_url);
      });
    });
  }
}

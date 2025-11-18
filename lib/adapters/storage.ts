/**
 * Storage provider adapter interface
 * Abstract file/image storage to allow different implementations
 */

export interface StorageProvider {
  /**
   * Upload a file and return its URL
   */
  upload(file: Buffer, filename: string, contentType: string): Promise<string>;

  /**
   * Delete a file by its URL or key
   */
  delete(url: string): Promise<void>;

  /**
   * Get a signed URL for secure access (optional)
   */
  getSignedUrl?(url: string, expiresIn?: number): Promise<string>;
}

/**
 * In-memory storage provider (stub for development/testing)
 */
export class InMemoryStorageProvider implements StorageProvider {
  private storage: Map<string, { buffer: Buffer; contentType: string }> = new Map();

  async upload(file: Buffer, filename: string, contentType: string): Promise<string> {
    const key = `${Date.now()}-${filename}`;
    this.storage.set(key, { buffer: file, contentType });
    return `/uploads/${key}`;
  }

  async delete(url: string): Promise<void> {
    const key = url.replace('/uploads/', '');
    this.storage.delete(key);
  }

  async getSignedUrl(url: string, expiresIn: number = 3600): Promise<string> {
    // In memory, just return the same URL
    return url;
  }

  // Helper for testing
  get(key: string): { buffer: Buffer; contentType: string } | undefined {
    return this.storage.get(key);
  }
}

// Default provider instance
let storageProvider: StorageProvider = new InMemoryStorageProvider();

export function getStorageProvider(): StorageProvider {
  return storageProvider;
}

export function setStorageProvider(provider: StorageProvider): void {
  storageProvider = provider;
}

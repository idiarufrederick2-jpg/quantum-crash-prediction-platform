import * as crypto from 'crypto';

export interface FairnessData {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  hash: string;
  multiplier: number;
}

export class FairnessService {
  private static instance: FairnessService;
  private serverSeed: string;

  constructor() {
    this.serverSeed = this.generateRandomSeed();
  }

  static getInstance(): FairnessService {
    if (!FairnessService.instance) {
      FairnessService.instance = new FairnessService();
    }
    return FairnessService.instance;
  }

  private generateRandomSeed(length: number = 12): string {
    return crypto.randomBytes(length).toString('hex');
  }

  generatePrediction(nonce: number): FairnessData {
    const clientSeed = this.generateRandomSeed();
    const message = `${clientSeed}:${nonce}`;
    
    // Generate HMAC using server seed as key
    const hmac = crypto.createHmac('sha256', this.serverSeed);
    hmac.update(message);
    const hash = hmac.digest('hex');
    
    // Use hash to determine multiplier
    const resultInt = parseInt(hash.slice(0, 8), 16);
    const multiplier = Math.max(1.0, (resultInt % 10000) / 100.0);
    
    return {
      serverSeed: this.serverSeed,
      clientSeed,
      nonce,
      hash,
      multiplier: parseFloat(multiplier.toFixed(2))
    };
  }

  verifyPrediction(serverSeed: string, clientSeed: string, nonce: number): FairnessData {
    const message = `${clientSeed}:${nonce}`;
    
    const hmac = crypto.createHmac('sha256', serverSeed);
    hmac.update(message);
    const hash = hmac.digest('hex');
    
    const resultInt = parseInt(hash.slice(0, 8), 16);
    const multiplier = Math.max(1.0, (resultInt % 10000) / 100.0);
    
    return {
      serverSeed,
      clientSeed,
      nonce,
      hash,
      multiplier: parseFloat(multiplier.toFixed(2))
    };
  }

  getServerSeed(): string {
    return this.serverSeed;
  }

  rotateServerSeed(): string {
    this.serverSeed = this.generateRandomSeed();
    return this.serverSeed;
  }
}

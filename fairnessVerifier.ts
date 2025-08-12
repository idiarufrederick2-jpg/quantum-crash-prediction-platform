export interface VerificationResult {
  isValid: boolean;
  calculatedMultiplier: number;
  providedMultiplier: number;
  hash: string;
}

export class FairnessVerifier {
  static async verifyPrediction(
    serverSeed: string,
    clientSeed: string,
    nonce: number,
    providedMultiplier: number,
    providedHash: string
  ): Promise<VerificationResult> {
    try {
      const message = `${clientSeed}:${nonce}`;
      
      // Convert server seed to key data
      const encoder = new TextEncoder();
      const keyData = encoder.encode(serverSeed);
      const msgData = encoder.encode(message);

      // Import key for HMAC
      const key = await crypto.subtle.importKey(
        "raw",
        keyData,
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );

      // Generate HMAC
      const signature = await crypto.subtle.sign("HMAC", key, msgData);
      
      // Convert to hex string
      const hashArray = Array.from(new Uint8Array(signature));
      const calculatedHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      
      // Calculate multiplier from hash
      const resultInt = parseInt(calculatedHash.slice(0, 8), 16);
      const calculatedMultiplier = Math.max(1.0, (resultInt % 10000) / 100.0);
      
      return {
        isValid: Math.abs(calculatedMultiplier - providedMultiplier) < 0.01 && 
                calculatedHash === providedHash,
        calculatedMultiplier: parseFloat(calculatedMultiplier.toFixed(2)),
        providedMultiplier,
        hash: calculatedHash,
      };
    } catch (error) {
      console.error('Verification error:', error);
      return {
        isValid: false,
        calculatedMultiplier: 0,
        providedMultiplier,
        hash: '',
      };
    }
  }

  static formatTime(date: Date): string {
    return date.toLocaleString("en-NG", { 
      timeZone: "Africa/Lagos",
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  static getNigeriaTime(): Date {
    return new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Lagos" }));
  }
}

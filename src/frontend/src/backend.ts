// Auto-generated stub for PharmaCare offline app
// This app does not use the ICP backend canister

import type { Identity } from "@icp-sdk/core/agent";

export interface backendInterface {
  _initializeAccessControlWithSecret(token: string): Promise<void>;
}

export type CreateActorOptions = {
  agentOptions?: { identity?: Identity };
  actorOptions?: unknown;
};

export class ExternalBlob {
  bucketName: string;
  key: string;
  onProgress?: ((progress: number) => void) | undefined;
  
  constructor(bucketName: string, key: string) {
    this.bucketName = bucketName;
    this.key = key;
  }
  
  async getBytes(): Promise<Uint8Array> {
    return new Uint8Array();
  }
  
  static fromURL(url: string): ExternalBlob {
    return new ExternalBlob("default", url);
  }
  
  toURL(): string {
    return this.key;
  }
}

export function createActor(
  _canisterId: string,
  _uploadFile?: (file: ExternalBlob) => Promise<Uint8Array>,
  _downloadFile?: (bytes: Uint8Array) => Promise<ExternalBlob>,
  _options?: CreateActorOptions,
): backendInterface {
  return {
    _initializeAccessControlWithSecret: async (_token: string) => {
      // No-op for offline-only app
    },
  };
}

export const idlFactory = () => ({});

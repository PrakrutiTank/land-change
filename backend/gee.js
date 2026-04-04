import fs from 'fs';
import path from 'path';
import ee from '@google/earthengine';

let isInitialized = false;

export async function initGEE() {
  if (isInitialized) return ee;

  let keyData;
  const envKey = process.env.GEE_SERVICE_ACCOUNT_KEY;

  if (envKey && envKey.trim().startsWith('{')) {
    // Attempt to parse the environment variable directly as a JSON string
    try {
      keyData = JSON.parse(envKey);
    } catch (err) {
      throw new Error('GEE_SERVICE_ACCOUNT_KEY env var is present but is not valid JSON.');
    }
  } else {
    // Fall back to treating it as a file path
    const keyFilePath = envKey || path.resolve(process.cwd(), 'gee-service-account.json');
    if (!fs.existsSync(keyFilePath)) {
      throw new Error(`GEE service account key not found. Ensure GEE_SERVICE_ACCOUNT_KEY env var is valid JSON, or place 'gee-service-account.json' at root.`);
    }
    keyData = JSON.parse(fs.readFileSync(keyFilePath, 'utf-8'));
  }

  await new Promise((resolve, reject) => {
    ee.data.authenticateViaPrivateKey(keyData, (err) => {
      if (err) return reject(err);

      ee.initialize(null, null, () => {
        isInitialized = true;
        resolve();
      }, (initErr) => {
        reject(initErr);
      });
    });
  });

  return ee;
}
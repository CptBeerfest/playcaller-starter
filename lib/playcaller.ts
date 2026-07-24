import { PlaycallerApiClient } from "@playcaller/sdk";

export function getPlaycallerClient() {
  const apiKey = process.env.PLAYCALLER_API_KEY;
  if (!apiKey) {
    throw new Error(
      "PLAYCALLER_API_KEY is not set. Copy .env.example to .env.local and add your free Sandbox key from https://playcallerapp.com/developer",
    );
  }
  return new PlaycallerApiClient({ apiKey });
}

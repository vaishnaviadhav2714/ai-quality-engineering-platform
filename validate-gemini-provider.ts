import 'dotenv/config';
import { GeminiProvider } from './ai-engine/providers/gemini/gemini-provider';

async function main() {
  const provider = new GeminiProvider();

  const response = await provider.generate(
    'Return only this JSON: {"status":"connected"}',
  );

  console.log('Gemini connection successful!');
  console.log('Response:', response);
}

main().catch((error: unknown) => {
  console.error(
    'Gemini connection failed:',
    error instanceof Error ? error.message : 'Unknown error',
  );
  process.exitCode = 1;
});
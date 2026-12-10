import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
// Se o Chrome do Remotion não abrir, aponte para o chrome-headless-shell do Playwright:
// REMOTION_CHROME=/caminho/chrome-headless-shell npx remotion ...
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);

import {fileURLToPath} from 'node:url';
process.env.SAGUNTUM_CASTLE_QA_DIRECTORY=process.env.SAGUNTUM_CASTLE_QA_DIRECTORY || fileURLToPath(new URL('./',import.meta.url));
await import('../validation-v54/export-castle-cameras.mjs');

#!/usr/bin/env node
/**
 * KHADMA Nationwide Multi-City Migration Script (Idempotent, Non-Destructive)
 *
 * Defaults to `--dry-run`. Pass `--apply` explicitly to write changes.
 * 1. Initializes `settings/cities` with the 6 active launch cities (Oran, Algiers,
 *    Constantine, Annaba, Sétif, Saïda) if not already configured.
 * 2. Backfills `city: 'oran'` and `wilayaCode: '31'` on legacy `gigs` documents
 *    missing those fields without touching timestamps, status, or ownership.
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const requireFromFunctions = createRequire(
  path.resolve(__dirname, '..', 'functions', 'package.json')
);
const { initializeApp, applicationDefault } = requireFromFunctions('firebase-admin/app');
const { getFirestore, FieldValue } = requireFromFunctions('firebase-admin/firestore');

const APPLY = process.argv.includes('--apply');
const projectArg = process.argv.find((a) => a.startsWith('--project='));
const PROJECT_ID = projectArg ? projectArg.split('=')[1] : process.env.GCLOUD_PROJECT || 'khadma-oran-staging';

const INITIAL_LAUNCH_CITIES = {
  oran: { enabled: true, sortOrder: 1 },
  algiers: { enabled: true, sortOrder: 2 },
  constantine: { enabled: true, sortOrder: 3 },
  annaba: { enabled: true, sortOrder: 4 },
  setif: { enabled: true, sortOrder: 5 },
  saida: { enabled: true, sortOrder: 6 }
};

async function main() {
  console.log(`[migrate-multi-city] project=${PROJECT_ID} mode=${APPLY ? 'APPLY' : 'DRY-RUN'}`);
  initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });
  const db = getFirestore();

  // 1. Initialize settings/cities if missing
  const citiesRef = db.collection('settings').doc('cities');
  const citiesSnap = await citiesRef.get();
  if (!citiesSnap.exists) {
    console.log('[migrate-multi-city] settings/cities missing -> will initialize 6 launch cities.');
    if (APPLY) {
      await citiesRef.set({
        cities: INITIAL_LAUNCH_CITIES,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: 'system:multi-city-migration'
      });
      console.log('[migrate-multi-city] settings/cities initialized.');
    }
  } else {
    console.log('[migrate-multi-city] settings/cities already exists -> preserved.');
  }

  // 2. Backfill legacy Oran gigs missing city or wilayaCode
  const gigsSnap = await db.collection('gigs').get();
  let needsBackfill = 0;
  let updated = 0;
  const batch = db.batch();

  for (const docSnap of gigsSnap.docs) {
    const data = docSnap.data();
    if (!data.city || !data.wilayaCode) {
      needsBackfill += 1;
      if (APPLY) {
        batch.update(docSnap.ref, {
          ...(data.city ? {} : { city: 'oran' }),
          ...(data.wilayaCode ? {} : { wilayaCode: '31' })
        });
        updated += 1;
      }
    }
  }

  if (APPLY && updated > 0) {
    await batch.commit();
  }
  console.log(
    `[migrate-multi-city] scanned=${gigsSnap.size} needsBackfill=${needsBackfill} updated=${updated}`
  );
}

main().catch((err) => {
  console.error('[migrate-multi-city] fatal:', err);
  process.exit(1);
});

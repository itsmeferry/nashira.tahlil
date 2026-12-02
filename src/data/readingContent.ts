import type { ContentCategory, ContentRecord } from '../../shared/domain/models';
import { DOA_RECORDS, MC_RECORDS } from './mcDoaData';
import { TAHLIL_RECORDS } from './tahlilData';
import { YASIN_RECORDS } from './yasinData';

export const PREVIEW_READING_CONTENT: Record<ContentCategory, ContentRecord[]> = {
  mc: MC_RECORDS,
  yasin: YASIN_RECORDS,
  tahlil: TAHLIL_RECORDS,
  doa: DOA_RECORDS,
};

export { DOA_RECORDS, MC_RECORDS, TAHLIL_RECORDS, YASIN_RECORDS };

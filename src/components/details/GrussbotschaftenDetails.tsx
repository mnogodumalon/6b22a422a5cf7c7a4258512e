import type { Grussbotschaften } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface GrussbotschaftenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Grussbotschaften;
}

export function GrussbotschaftenDetails({
  record,
}: GrussbotschaftenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('grussbotschaften', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('grussbotschaften', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('grussbotschaften', 'nachricht')} value={record.fields.nachricht} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('grussbotschaften', 'datum')} value={record.fields.datum} format="date" />
        <RecordField label={fieldLabel('grussbotschaften', 'oeffentlich')} value={record.fields.oeffentlich} format="bool" />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.GRUSSBOTSCHAFTEN} recordId={record.record_id} readOnly={!perms.canWrite('grussbotschaften')} />
    </>
  );
}

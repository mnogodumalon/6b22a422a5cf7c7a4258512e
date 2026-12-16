/**
 * Grußbotschaft erfassen — 4-Schritt-Wizard.
 * Steps: 1) Vor- und Nachname → 2) Nachricht → 3) Öffentlich anzeigen? → 4) Prüfen & speichern.
 * Reads: —. Writes: grussbotschaften (datum wird vom Flow auf heute gesetzt).
 * Composes: IntentWizardShell, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { todayIso, formatFieldValue } from '@/lib/journey';
import { useGrussbotschaftErfassenFlow } from '@/lib/journey/flows/GrussbotschaftErfassen';
import { tx } from '@/i18n';

export default function GrussbotschaftErfassenPage() {
  const [step, setStep] = useState(1);
  const flow = useGrussbotschaftErfassenFlow({
    steps: { vorname: 1, nachname: 1, nachricht: 2, oeffentlich: 3 },
  });
  const form = flow.forms.grussbotschaften;

  return (
    <IntentWizardShell
      title={tx('Grußbotschaft erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine neue Grußbotschaft aufnehmen und festlegen, ob sie öffentlich erscheint.'),
        needs: [tx('Name der Person'), tx('Text der Botschaft')],
      }}
    >
      <WizardStep label={tx('Name')} description={tx('Von wem stammt die Grußbotschaft?')}>
        <div className="space-y-4">
          <Bound form={form} name="vorname" />
          <Bound form={form} name="nachname" />
          <StepNav hideBack onNext={() => flow.validateStep(1)} nextStepLabel={tx('Nachricht')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Nachricht')} description={tx('Schreibe den Text der Grußbotschaft.')}>
        <div className="space-y-4">
          <Bound form={form} name="nachricht" rows={6} />
          <StepNav onBack={() => setStep(1)} onNext={() => flow.validateStep(2)} nextStepLabel={tx('Sichtbarkeit')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Sichtbarkeit')} description={tx('Darf die Botschaft öffentlich angezeigt werden?')}>
        <div className="space-y-4">
          <Bound form={form} name="oeffentlich" />
          <StepNav onBack={() => setStep(2)} onNext={() => flow.validateStep(3)} nextStepLabel={tx('Prüfen')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'datum', label: tx('Datum'), value: formatFieldValue('grussbotschaften', 'datum', todayIso()) }]}
            whatHappensNext={tx('Die Grußbotschaft wird mit dem heutigen Datum gespeichert.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[{ label: tx('Zum Dashboard'), href: '#/' }]}
        />
      )}
    </IntentWizardShell>
  );
}

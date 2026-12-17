"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { MOCK_KNOWN_USER } from "@/data/mock-known-user";
import { useConnectionCardForm } from "@/hooks/useConnectionCardForm";
import type {
  DecisionKey,
  DecisionsState,
  MyInformationState,
} from "@/types/connection-card";
import { CheckboxField } from "../../ui/CheckboxField";
import { TextAreaField } from "../../ui/TextAreaField";
import { TextField } from "../../ui/TextField";
import { SuccessState } from "../SuccessState";
import { FloatingFormNav } from "./FloatingFormNav";
import { GLASS_BACKDROP } from "./GlassSurface";

const cardClass =
  "rounded-[20px] bg-white shadow-[0_0_23.5px_0_#00000026]";

const NEXT_STEP_OPTIONS: { key: DecisionKey; label: string }[] = [
  { key: "committingToJesus", label: "I am committed my life to Jesus." },
  {
    key: "recommittingToJesus",
    label: "I am recommitting my life to Jesus.",
  },
  { key: "waterBaptism", label: "I want to be water baptized." },
  {
    key: "ministryTeamReachOut",
    label:
      "I would like someone from the Ministry Team to reach out to me.",
  },
];

const LEGAL_NOTE =
  "By checking a box, you consent to receiving text messages from Church of the Highlands. Reply “STOP” at anytime to opt-out of communication.";

function knownUserInformation(): MyInformationState {
  return {
    firstName: MOCK_KNOWN_USER.firstName,
    lastName: MOCK_KNOWN_USER.lastName,
    email: MOCK_KNOWN_USER.email,
    phone: MOCK_KNOWN_USER.phone ?? "",
    campus: MOCK_KNOWN_USER.campus ?? "",
    isFirstTimeGuest: false,
    notes: "",
    birthdate: "",
  };
}

function personalErrors(
  info: MyInformationState
): Partial<Record<"firstName" | "lastName" | "phone" | "email" | "birthdate", string>> {
  const errors: Partial<
    Record<"firstName" | "lastName" | "phone" | "email" | "birthdate", string>
  > = {};
  if (!info.firstName.trim()) errors.firstName = "Enter your first name.";
  if (!info.lastName.trim()) errors.lastName = "Enter your last name.";
  if (!info.phone.trim()) errors.phone = "Enter your phone number.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) {
    errors.email = "Enter a valid email.";
  }
  if (!info.birthdate?.trim()) errors.birthdate = "Enter your birthdate.";
  return errors;
}

function StepProgress({ step }: { step: 1 | 2 }) {
  return (
    <div className="flex w-[82px] shrink-0 flex-col items-end gap-2">
      <p className="text-[10px] font-bold tracking-[0.8px] whitespace-nowrap text-cc-blue uppercase">
        Step {step} of 2
      </p>
      <div className="flex h-[5px] w-full gap-1" aria-hidden="true">
        <span
          className={`h-[5px] flex-1 rounded-full ${
            step === 1 ? "bg-cc-blue-soft" : "bg-cc-mist"
          }`}
        />
        <span
          className={`h-[5px] flex-1 rounded-full ${
            step === 2 ? "bg-cc-blue-soft" : "bg-cc-mist"
          }`}
        />
      </div>
    </div>
  );
}

function SectionHeading({
  title,
  helper,
  helperTone = "text",
}: {
  title: string;
  helper: string;
  helperTone?: "text" | "pill";
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-[12px] font-bold tracking-normal text-cc-blue uppercase">
        {title}
      </h2>
      {helperTone === "pill" ? (
        <span className="rounded-full bg-cc-mist px-2 py-1 text-[10px] font-semibold text-cc-muted">
          {helper}
        </span>
      ) : (
        <p className="text-[10px] font-normal text-cc-muted">{helper}</p>
      )}
    </div>
  );
}

interface ConnectionCardV2PageProps {
  /** Recognized visitor lands on the welcome-back step. */
  recognized?: boolean;
}

export function ConnectionCardV2Page({
  recognized = false,
}: ConnectionCardV2PageProps) {
  const [step, setStep] = useState<1 | 2>(recognized ? 2 : 1);
  const [attempted, setAttempted] = useState(false);

  const {
    myInformation,
    decisions,
    prayerRequest,
    updateMyInformation,
    updateDecisions,
    updatePrayerRequest,
    setMyInformation,
    isSubmitting,
    isSuccess,
    submitError,
    handleSectionSubmit,
    resetForm,
  } = useConnectionCardForm({
    isKnownUser: recognized,
    initialMyInformation: recognized ? knownUserInformation() : undefined,
  });

  const errors = attempted ? personalErrors(myInformation) : {};

  function goToStep(next: 1 | 2) {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1) {
      setAttempted(true);
      if (Object.keys(personalErrors(myInformation)).length > 0) return;
      goToStep(2);
      return;
    }
    void handleSectionSubmit("all");
  }

  function handleReset() {
    resetForm();
    setAttempted(false);
    if (recognized) {
      setMyInformation(knownUserInformation());
      setStep(2);
    } else {
      setStep(1);
    }
    window.scrollTo({ top: 0 });
  }

  if (isSuccess) {
    return (
      <div className="min-h-dvh flex-1 bg-white">
        <main className="mx-auto flex min-h-dvh w-full max-w-[390px] items-center px-6 py-10">
          <SuccessState onReset={handleReset} />
        </main>
      </div>
    );
  }

  const welcome = recognized && step === 2;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative min-h-dvh flex-1 bg-transparent text-cc-ink"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={GLASS_BACKDROP}
        alt=""
        className="pointer-events-none fixed inset-0 z-0 h-dvh w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 bottom-[8.75rem] z-[1] bg-white"
      />
      <main className="relative z-10 mx-auto flex w-full max-w-[390px] flex-col gap-[30px] px-6 pt-[34px] pb-40">
        {welcome ? (
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="text-[21px] font-bold leading-[1.1]">
                Welcome back,
                <br />
                {myInformation.firstName || MOCK_KNOWN_USER.firstName}!
              </h1>
              <Link
                href="/v2"
                replace
                className="w-fit text-[14px] leading-normal text-cc-blue underline decoration-solid"
              >
                Not you? Start over
              </Link>
            </div>
            <div className="pt-2.5">
              <StepProgress step={2} />
            </div>
          </div>
        ) : (
          <div className="flex items-end justify-between gap-4">
            <h1
              className={`font-bold leading-[1.1] ${
                step === 1 ? "text-[20px]" : "text-[21px]"
              }`}
            >
              Let’s Connect
            </h1>
            <StepProgress step={step} />
          </div>
        )}

        {step === 1 ? (
          <section className={`${cardClass} flex flex-col gap-2.5 px-[18px] pt-4 pb-[14px]`}>
            <SectionHeading title="Personal info" helper="Required" />
            <div className="flex flex-col gap-3">
              <TextField
                id="v2-first-name"
                label="First name"
                placeholder="First Name"
                autoComplete="given-name"
                appearance="connection"
                value={myInformation.firstName}
                onChange={(firstName) => updateMyInformation({ firstName })}
                error={errors.firstName}
                required
              />
              <TextField
                id="v2-last-name"
                label="Last name"
                placeholder="Last Name"
                autoComplete="family-name"
                appearance="connection"
                value={myInformation.lastName}
                onChange={(lastName) => updateMyInformation({ lastName })}
                error={errors.lastName}
                required
              />
              <TextField
                id="v2-phone"
                label="Phone number"
                placeholder="(555) 000-0000"
                type="tel"
                autoComplete="tel"
                appearance="connection"
                value={myInformation.phone}
                onChange={(phone) => updateMyInformation({ phone })}
                error={errors.phone}
                required
              />
              <TextField
                id="v2-email"
                label="Email"
                placeholder="name@example.com"
                type="email"
                autoComplete="email"
                appearance="connection"
                value={myInformation.email}
                onChange={(email) => updateMyInformation({ email })}
                error={errors.email}
                required
              />
              <TextField
                id="v2-birthdate"
                label="Birthdate"
                placeholder="Birthdate"
                autoComplete="bday"
                appearance="connection"
                value={myInformation.birthdate ?? ""}
                onChange={(birthdate) => updateMyInformation({ birthdate })}
                error={errors.birthdate}
                required
              />
            </div>
          </section>
        ) : (
          <div className="flex flex-col gap-5">
            <CommitmentsCard
              includeFirstTimeGuest={!recognized}
              isFirstTimeGuest={myInformation.isFirstTimeGuest}
              decisions={decisions}
              onFirstTimeGuest={(isFirstTimeGuest) =>
                updateMyInformation({ isFirstTimeGuest })
              }
              onDecision={(patch) => updateDecisions(patch)}
            />
            <section className={`${cardClass} flex flex-col gap-2.5 px-[18px] pt-4 pb-[14px]`}>
              <SectionHeading
                title="My prayer request"
                helper="Optional"
                helperTone="pill"
              />
              <TextAreaField
                id="v2-prayer"
                label="Prayer request"
                placeholder="How can we pray with you?"
                appearance="connection"
                value={prayerRequest.request}
                onChange={(request) => updatePrayerRequest({ request })}
              />
              <CheckboxField
                id="v2-confidential"
                label="Keep my request confidential."
                appearance="connection"
                connectionGap="2.5"
                checked={prayerRequest.keepConfidential}
                onChange={(keepConfidential) =>
                  updatePrayerRequest({ keepConfidential })
                }
              />
            </section>
            {submitError && (
              <p className="text-[13px] text-red-600" role="alert">
                {submitError}
              </p>
            )}
          </div>
        )}
      </main>

      <FloatingFormNav
        step={step}
        isSubmitting={isSubmitting}
        onBack={() => goToStep(1)}
      />

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20">
        <p className="mx-auto w-full max-w-[390px] px-6 pb-[18px] text-center text-[9px] leading-[1.35] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
          {LEGAL_NOTE}
        </p>
      </div>
    </form>
  );
}

function CommitmentsCard({
  includeFirstTimeGuest,
  isFirstTimeGuest,
  decisions,
  onFirstTimeGuest,
  onDecision,
}: {
  includeFirstTimeGuest: boolean;
  isFirstTimeGuest: boolean;
  decisions: DecisionsState;
  onFirstTimeGuest: (checked: boolean) => void;
  onDecision: (patch: Partial<DecisionsState>) => void;
}) {
  const rows: { id: string; label: string; checked: boolean; onChange: (checked: boolean) => void }[] =
    [
      ...(includeFirstTimeGuest
        ? [
            {
              id: "v2-first-time",
              label: "I am a First-Time Guest.",
              checked: isFirstTimeGuest,
              onChange: onFirstTimeGuest,
            },
          ]
        : []),
      ...NEXT_STEP_OPTIONS.map((option) => ({
        id: `v2-${option.key}`,
        label: option.label,
        checked: decisions[option.key],
        onChange: (checked: boolean) => onDecision({ [option.key]: checked }),
      })),
    ];

  return (
    <section className={`${cardClass} px-[18px] pt-4 pb-3`}>
      <SectionHeading title="My next step" helper="Select all that apply" />
      <div className="pt-2">
        {rows.map((row, index) => (
          <div key={row.id} className="flex flex-col gap-1">
            <CheckboxField
              id={row.id}
              label={row.label}
              appearance="connection"
              checked={row.checked}
              onChange={row.onChange}
            />
            {index < rows.length - 1 && (
              <div className="h-px w-full bg-cc-mist" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

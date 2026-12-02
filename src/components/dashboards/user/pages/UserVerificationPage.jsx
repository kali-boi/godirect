import React from 'react';
import { ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../../../contexts/AuthContext';

export default function UserVerificationPage() {
  const { user, profile } = useAuth();

  const isEmailVerified = Boolean(user?.email);
  const isPhoneVerified = Boolean(profile?.phone || user?.user_metadata?.phone);
  const isKycVerified = profile?.kyc_status === 'verified';

  const steps = [
    {
      id: 1,
      label: 'Email address',
      desc: user?.email ? `Verified as ${user.email}` : 'Confirm your email address.',
      done: isEmailVerified
    },
    {
      id: 2,
      label: 'Phone number',
      desc: isPhoneVerified
        ? `Linked: ${profile?.phone || user?.user_metadata?.phone}`
        : 'Add your phone number in Profile settings.',
      done: isPhoneVerified
    },
    {
      id: 3,
      label: 'Government ID (NIN, Passport, or Driver’s License)',
      desc: isKycVerified
        ? 'Your identity has been verified.'
        : 'Required for faster landlord approval and high-value escrow bookings.',
      done: isKycVerified
    }
  ];

  const completedSteps = steps.filter((s) => s.done).length;
  const progress = Math.round((completedSteps / steps.length) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#122525] tracking-tight">ID verification</h2>
        <p className="text-sm text-neutral-600 mt-0.5">
          Verify your details to speed up landlord approvals and escrow bookings.
        </p>
      </div>

      {/* Progress Card */}
      <div className="bg-[#122525] text-white rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#CC9955] uppercase tracking-wider">
              Verification status
            </p>
            <h3 className="text-lg font-bold mt-1">
              {isKycVerified ? 'Verified member' : 'Basic member'}
            </h3>
            <p className="text-xs text-white/75 mt-1">
              {completedSteps} of {steps.length} steps completed
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#CC9955]" />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="h-2 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#018F8B] rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-right text-xs font-medium text-white/75">{progress}% complete</div>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step) => (
          <div
            key={step.id}
            className="bg-white p-4 sm:p-5 rounded-xl border border-neutral-200 flex items-start gap-3.5"
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                step.done ? 'bg-[#018F8B]/10 text-[#018F8B]' : 'bg-neutral-100 text-neutral-500'
              }`}
            >
              {step.done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
            </div>

            <div className="flex-1 min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-sm text-[#122525]">{step.label}</h4>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                    step.done
                      ? 'bg-[#018F8B]/10 text-[#018F8B]'
                      : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {step.done ? 'Complete' : 'Pending'}
                </span>
              </div>
              <p className="text-xs text-neutral-500">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, IndianRupee, MapPin, ShieldCheck } from 'lucide-react';
import type { SolutionDetail } from '../types/farmsetu';

interface SolutionCardProps {
  solution: SolutionDetail;
  isRecommended: boolean;
}

const SolutionCard: React.FC<SolutionCardProps> = ({ solution, isRecommended }) => {
  return (
    <article
      className={`rounded-2xl p-5 sm:p-6 border bg-white flex flex-col justify-between gap-5 ${
        isRecommended ? 'border-[#166534] ring-1 ring-[#166534]/20' : 'border-[#DCE2D7]'
      }`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E5D52]">
          <span className="font-semibold text-[#166534]">
            {solution.label} · {solution.category}
          </span>
          {isRecommended && (
            <span className="inline-flex items-center gap-1 font-medium text-[#166534]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Best Fit for Context
            </span>
          )}
        </div>

        <h4 className="text-lg font-semibold text-[#18291E] leading-snug">{solution.title}</h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3 border-y border-[#ECEFE8] text-sm">
          <div className="flex items-start gap-2">
            <IndianRupee className="w-4 h-4 text-[#166534] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-[#4E5D52]">Estimated Cost</p>
              <p className="font-mono-tabular font-medium text-[#18291E]">{solution.estimatedCostInr}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-[#166534] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-[#4E5D52]">Time Required</p>
              <p className="font-medium text-[#18291E]">{solution.timeRequired}</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#3B4C40]">What to Do</p>
          <p className="text-sm text-[#18291E] leading-relaxed">{solution.whatToDo}</p>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#3B4C40]">Why It Works</p>
          <p className="text-sm text-[#4E5D52] leading-relaxed">{solution.whyItWorks}</p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#3B4C40]">Step-by-Step Implementation</p>
          <ol className="space-y-1.5 text-sm text-[#18291E] list-decimal list-inside">
            {solution.implementationSteps.map((step, idx) => (
              <li key={idx} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#3B4C40]">Required Materials</p>
          <ul className="text-sm text-[#4E5D52] space-y-1">
            {solution.requiredMaterials.map((item, idx) => (
              <li key={idx}>· {item}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#3B4C40]">Expected Benefits</p>
          <p className="text-sm text-[#166534] leading-relaxed">{solution.expectedBenefits}</p>
        </div>

        <div className="rounded-xl bg-[#FDF8EF] border border-[#EFE2C6] p-3.5 space-y-1">
          <p className="text-xs font-semibold text-[#92400E] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            Potential Risks & Precautions
          </p>
          <p className="text-xs text-[#78350F] leading-relaxed">{solution.potentialRisks}</p>
        </div>
      </div>

      <div className="pt-3 border-t border-[#ECEFE8] space-y-2 text-xs text-[#4E5D52]">
        <p className="flex items-start gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#166534] mt-0.5 shrink-0" />
          <span>
            <strong className="text-[#18291E]">Local Availability:</strong> {solution.localAvailability}
          </span>
        </p>
        <div>
          <strong className="text-[#18291E]">Supporting References:</strong>
          <ul className="mt-1 space-y-0.5">
            {solution.references.map((ref, idx) => (
              <li key={idx}>· {ref}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
};

interface SolutionComparisonProps {
  solutionA: SolutionDetail;
  solutionB: SolutionDetail;
  recommendedOption: 'solution_a' | 'solution_b' | 'expert_consult';
  recommendationReason: string;
  safetyNotice: string;
}

export const SolutionComparison: React.FC<SolutionComparisonProps> = ({
  solutionA,
  solutionB,
  recommendedOption,
  recommendationReason,
  safetyNotice,
}) => {
  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-[#F2F4EF] border border-[#DCE2D7] p-4 space-y-1.5">
        <p className="text-xs font-semibold text-[#166534]">Location & Budget Recommendation</p>
        <p className="text-sm text-[#18291E] leading-relaxed">{recommendationReason}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <SolutionCard solution={solutionA} isRecommended={recommendedOption === 'solution_a'} />
        <SolutionCard solution={solutionB} isRecommended={recommendedOption === 'solution_b'} />
      </div>

      <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#991B1B]">Agricultural Safety & Dosage Notice</p>
          <p className="text-xs text-[#7F1D1D] leading-relaxed">{safetyNotice}</p>
        </div>
      </div>
    </div>
  );
};

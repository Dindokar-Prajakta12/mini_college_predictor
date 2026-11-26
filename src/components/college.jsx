import React, { useState } from "react";
import { formatINR, formatRank } from "../utils/predictor";

/**
 * CollegeCard displays an individual college match
 * Requirements:
 * - Display name, course, state, closing rank, and formatted annual fee
 * - Accessible labels and semantic structure
 * - Fully responsive card layout
 */
export function CollegeCard({ college, index, candidateRank, maxFee }) {
  const isCandidateEligible = candidateRank && candidateRank <= college.closingRank;
  const rankBuffer = candidateRank ? college.closingRank - candidateRank : null;
  const feeSavings = maxFee ? maxFee - college.annualFee : null;

  return (
    <article
      className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-5 md:p-6 flex flex-col justify-between relative overflow-hidden group hover:border-indigo-300"
      aria-labelledby={`college-title-${college.id}`}
    >
      {/* Top Banner with Match Rank & Eligibility Tag */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs shadow-xs"
            aria-label={`Ranked match #${index + 1}`}
          >
            #{index + 1}
          </span>
          <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Eligible Match
          </span>
        </div>

        {/* Course Badge */}
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
            college.course === "B.Tech"
              ? "bg-blue-50 text-blue-700 border-blue-200"
              : "bg-purple-50 text-purple-700 border-purple-200"
          }`}
        >
          {college.course}
        </span>
      </div>

      {/* College Title & Location */}
      <div className="mb-5">
        <h3
          id={`college-title-${college.id}`}
          className="text-lg md:text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug"
        >
          {college.name}
        </h3>
        <p className="flex items-center gap-1.5 text-sm text-slate-600 mt-1.5">
          <svg
            className="w-4 h-4 text-slate-400 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span className="font-medium text-slate-700">{college.state}</span>
        </p>
      </div>

      {/* Key Metric Highlights Grid */}
      <div className="grid grid-cols-2 gap-3 py-3 px-3.5 bg-slate-50/80 rounded-xl border border-slate-100 mb-4">
        {/* Closing Rank */}
        <div>
          <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide block">
            Closing Rank
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-base md:text-lg font-bold text-slate-900">
              {formatRank(college.closingRank)}
            </span>
          </div>
          {rankBuffer !== null && rankBuffer >= 0 && (
            <span className="text-[11px] text-emerald-800 font-medium block mt-0.5">
              +{formatRank(rankBuffer)} rank buffer
            </span>
          )}
        </div>

        {/* Annual Fee */}
        <div>
          <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide block">
            Annual Fee
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-base md:text-lg font-bold text-slate-900">
              {formatINR(college.annualFee)}
            </span>
          </div>
          <span className="text-[11px] text-slate-600 block mt-0.5">
            per year
          </span>
        </div>
      </div>

      {/* Verification footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
        <span className="flex items-center gap-1 text-emerald-800 font-medium">
          <svg
            className="w-4 h-4 text-emerald-600 shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          Qualified Criteria
        </span>

        {feeSavings !== null && feeSavings > 0 && (
          <span className="text-slate-600 text-[11px]">
            Saves {formatINR(feeSavings)} vs max fee
          </span>
        )}
      </div>
    </article>
  );
}

/**
 * CollegeList renders the ranked list of matching colleges, or the no-match empty state,
 * with an integrated search bar to filter among eligible colleges.
 */
export function CollegeList({
  colleges,
  candidateRank,
  maxFee,
  hasSearched,
  onReset
}) {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter colleges matching the selected criteria by search keyword
  const filteredColleges = colleges.filter((college) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase().trim();
    return (
      college.name.toLowerCase().includes(term) ||
      college.state.toLowerCase().includes(term) ||
      college.course.toLowerCase().includes(term)
    );
  });

  if (!hasSearched) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
        <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-1">
          Ready to Find Your Eligible Colleges?
        </h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Fill in your course, exam rank, preferred state, and maximum annual fee in the predictor form, then click{" "}
          <strong className="text-indigo-600 font-semibold">"Predict Eligible Colleges"</strong>.
        </p>
      </div>
    );
  }

  // Clear No-Match State (Zero colleges meet the 4 criteria)
  if (colleges.length === 0) {
    return (
      <section
        className="bg-white rounded-2xl border-2 border-dashed border-amber-200 p-8 md:p-10 text-center shadow-xs"
        role="alert"
        aria-live="polite"
      >
        <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-100">
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <h3 className="text-xl font-bold text-slate-900 mb-2">
          No Colleges Found Matching Your Criteria
        </h3>
        <p className="text-slate-600 text-sm max-w-lg mx-auto mb-6">
          We could not find any college in the dataset that satisfies all 4 eligibility conditions for your inputs.
        </p>

        {/* Helpful diagnostic recommendations */}
        <div className="bg-slate-50 rounded-xl p-4 max-w-md mx-auto text-left mb-6 border border-slate-200/80">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Suggested adjustments:
          </h4>
          <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
            <li>Try increasing your <strong>maximum annual fee</strong> limit.</li>
            <li>Select <strong>"Any"</strong> for preferred state to see colleges across India.</li>
            <li>Verify your <strong>exam rank</strong> (must be ≤ college closing rank).</li>
          </ul>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Reset and Try Again
        </button>
      </section>
    );
  }

  // Matching Colleges List
  return (
    <section aria-label="Eligible Colleges Results" className="space-y-4">
      {/* Header bar with count and sort details */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <span>Eligible Colleges</span>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              {searchTerm.trim()
                ? `${filteredColleges.length} of ${colleges.length} ${filteredColleges.length === 1 ? "Match" : "Matches"}`
                : `${colleges.length} ${colleges.length === 1 ? "Match" : "Matches"}`}
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Ranked by <strong className="text-slate-700 font-semibold">Closing Rank (Ascending)</strong>, then by <strong className="text-slate-700 font-semibold">Annual Fee (Ascending)</strong>
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-auto">
          <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
          </svg>
          <span>Strict Sort Rule Applied</span>
        </div>
      </div>

      {/* Search Bar for filtering among eligible colleges */}
      <div className="relative">
        <label htmlFor="search-eligible-colleges" className="sr-only">
          Search colleges within eligible results
        </label>
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          id="search-eligible-colleges"
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by college name, state (e.g. Northstar, Maharashtra)..."
          className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-sm placeholder-slate-400 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-2xs transition-all"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none text-sm font-semibold"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {/* Results or Search Empty State */}
      {filteredColleges.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h4 className="text-base font-bold text-slate-800 mb-1">
            No Matching Colleges Found for "{searchTerm}"
          </h4>
          <p className="text-xs text-slate-500 mb-4 max-w-sm mx-auto">
            {colleges.length} colleges meet your selected rank and budget criteria, but none match this search keyword.
          </p>
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="text-xs px-3.5 py-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold border border-indigo-200 transition-colors"
          >
            Clear Search Filter
          </button>
        </div>
      ) : (
        /* Grid of Ranked College Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredColleges.map((college, idx) => (
            <CollegeCard
              key={college.id}
              college={college}
              index={idx}
              candidateRank={candidateRank}
              maxFee={maxFee}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default CollegeCard;

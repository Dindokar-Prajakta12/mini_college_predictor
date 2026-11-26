import React, { useState, useEffect } from "react";
import { fetchColleges } from "../services/collegeApi";
import { DEFAULT_COLLEGES, COURSES } from "../data/colleges";
import { predictColleges, validateInputs, formatINR, formatRank } from "../utils/predictor";
import { CollegeList } from "./college";

export default function Home() {
    // Dataset state
    const [dataset, setDataset] = useState(DEFAULT_COLLEGES);
    const [isLoadingData, setIsLoadingData] = useState(true);

    // Form input states
    const [course, setCourse] = useState("B.Tech");
    const [examRank, setExamRank] = useState("");
    const [preferredState, setPreferredState] = useState("Any");
    const [maxAnnualFee, setMaxAnnualFee] = useState("");

    // Validation & Result states
    const [errors, setErrors] = useState({});
    const [results, setResults] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [showDatasetTable, setShowDatasetTable] = useState(false);
    const [datasetSearch, setDatasetSearch] = useState("");

    // Load dataset from fetch API
    useEffect(() => {
        async function load() {
            setIsLoadingData(true);
            const data = await fetchColleges();
            setDataset(data);
            setIsLoadingData(false);
        }
        load();
    }, []);

    // Compute unique states from dataset
    const availableStates = ["Any", ...Array.from(new Set(dataset.map((c) => c.state))).sort()];

    // Handle Predict form submission
    const handlePredict = (e) => {
        if (e) e.preventDefault();

        const validation = validateInputs(
            { course, examRank, preferredState, maxAnnualFee },
            availableStates.filter((s) => s !== "Any")
        );

        if (!validation.isValid) {
            setErrors(validation.errors);
            return;
        }

        setErrors({});
        const eligibleColleges = predictColleges(dataset, {
            course,
            examRank,
            preferredState,
            maxAnnualFee
        });

        setResults(eligibleColleges);
        setHasSearched(true);
    };

    // Reset form
    const handleReset = () => {
        setCourse("B.Tech");
        setExamRank("");
        setPreferredState("Any");
        setMaxAnnualFee("");
        setErrors({});
        setResults([]);
        setHasSearched(false);
    };

    // Quick preset loader for fast testing
    const loadPreset = (presetCourse, presetRank, presetState, presetFee) => {
        setCourse(presetCourse);
        setExamRank(presetRank.toString());
        setPreferredState(presetState);
        setMaxAnnualFee(presetFee.toString());
        setErrors({});

        const eligible = predictColleges(dataset, {
            course: presetCourse,
            examRank: presetRank,
            preferredState: presetState,
            maxAnnualFee: presetFee
        });
        setResults(eligible);
        setHasSearched(true);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
            {/* Top Navigation / Brand Header */}
            <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg text-white font-black text-xl">
                            🎓
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                                Mini College Predictor
                            </h1>
                            <p className="text-xs text-slate-400">
                                Rule-Based Admissions Eligibility & Rank Verification
                            </p>
                        </div>
                    </div>

                    {/* Quick status pill & dataset toggle */}
                    {/* <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            {dataset.length} Colleges in Dataset
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowDatasetTable(!showDatasetTable)}
                            className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-600/80 hover:bg-indigo-600 text-white transition-colors"
                            aria-expanded={showDatasetTable}
                        >
                            {showDatasetTable ? "Hide Dataset" : "View Dataset"}
                        </button>
                    </div> */}
                </div>
            </header>

            {/* Dataset Drawer / Reference Accordion */}
            {showDatasetTable && (
                <section
                    className="bg-slate-100 border-b border-slate-300 py-6 px-4 sm:px-6 lg:px-8 animate-fade-in"
                    aria-label="Raw Dataset Reference"
                >
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                            <div>
                                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                                    Official College Dataset Reference
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Data loaded directly via client fetch from the verified dataset.
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    placeholder="Filter reference dataset..."
                                    value={datasetSearch}
                                    onChange={(e) => setDatasetSearch(e.target.value)}
                                    className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowDatasetTable(false)}
                                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold px-2 py-1"
                                >
                                    Close ✕
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                            <table className="w-full text-left text-xs text-slate-600">
                                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold border-b border-slate-200">
                                    <tr>
                                        <th scope="col" className="px-3.5 py-2.5">ID</th>
                                        <th scope="col" className="px-3.5 py-2.5">College Name</th>
                                        <th scope="col" className="px-3.5 py-2.5">Course</th>
                                        <th scope="col" className="px-3.5 py-2.5">State</th>
                                        <th scope="col" className="px-3.5 py-2.5 text-right">Closing Rank</th>
                                        <th scope="col" className="px-3.5 py-2.5 text-right">Annual Fee</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {dataset
                                        .filter(
                                            (col) =>
                                                !datasetSearch.trim() ||
                                                col.name.toLowerCase().includes(datasetSearch.toLowerCase().trim()) ||
                                                col.state.toLowerCase().includes(datasetSearch.toLowerCase().trim()) ||
                                                col.course.toLowerCase().includes(datasetSearch.toLowerCase().trim())
                                        )
                                        .map((col) => (
                                            <tr key={col.id} className="hover:bg-slate-50/80">
                                                <td className="px-3.5 py-2 font-mono text-slate-400">#{col.id}</td>
                                                <td className="px-3.5 py-2 font-semibold text-slate-900">{col.name}</td>
                                                <td className="px-3.5 py-2">
                                                    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${col.course === "B.Tech" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"
                                                        }`}>
                                                        {col.course}
                                                    </span>
                                                </td>
                                                <td className="px-3.5 py-2">{col.state}</td>
                                                <td className="px-3.5 py-2 text-right font-medium text-slate-800">
                                                    {formatRank(col.closingRank)}
                                                </td>
                                                <td className="px-3.5 py-2 text-right font-medium text-slate-800">
                                                    {formatINR(col.annualFee)}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            )}

            {/* Main Content Area */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
                {/* Intro banner */}
                <div className="mb-8 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                            Predict Your Eligible Colleges
                        </h2>
                        <p className="text-slate-600 text-sm mt-1 max-w-2xl">
                            Enter your exam rank and budget preferences to discover verified colleges you qualify for.
                            Eligibility is strictly evaluated against course cutoff ranks and annual fees.
                        </p>
                    </div>

                    {/* Quick preset testing buttons */}
                    <div className="flex flex-wrap items-center gap-1.5 self-center sm:self-auto">
                        <span className="text-xs font-semibold text-slate-500 mr-1">Quick Presets:</span>
                        <button
                            type="button"
                            onClick={() => loadPreset("B.Tech", 10000, "Any", 200000)}
                            className="text-xs px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold transition-colors border border-indigo-200"
                            title="Official Reference Check: B.Tech, Rank 10k, Any, ₹2 Lakh"
                        >
                            ★ Reference Check (B.Tech 10k)
                        </button>
                        <button
                            type="button"
                            onClick={() => loadPreset("MBA", 15000, "Maharashtra", 250000)}
                            className="text-xs px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 hover:bg-purple-100 font-medium transition-colors border border-purple-200"
                            title="MBA, Rank 15k, Maharashtra, ₹2.5 Lakh"
                        >
                            MBA Rank 15k
                        </button>
                        <button
                            type="button"
                            onClick={() => loadPreset("B.Tech", 8000, "Any", 250000)}
                            className="text-xs px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium transition-colors border border-emerald-200"
                            title="Top Merit: Rank 8k"
                        >
                            Top Merit (8k)
                        </button>
                    </div>
                </div>

                {/* 2-Column Responsive Layout: Left Form & Rules, Right Results */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT COLUMN: Input Form Controls (5 columns on desktop) */}
                    <div className="lg:col-span-5 space-y-6">
                        <form
                            onSubmit={handlePredict}
                            noValidate
                            className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5"
                            aria-label="College Predictor Input Form"
                        >
                            <div className="border-b border-slate-100 pb-3">
                                <h3 className="text-lg font-bold text-slate-900">
                                    Student & Exam Details
                                </h3>
                                <p className="text-xs text-slate-500">
                                    All fields are validated according to official admission constraints.
                                </p>
                            </div>

                            {/* Input 1: Course Selection */}
                            <fieldset>
                                <legend className="text-sm font-semibold text-slate-800 mb-2 flex items-center justify-between">
                                    <span>
                                        1. Select Course <span className="text-rose-500">*</span>
                                    </span>
                                    <span className="text-xs text-slate-400 font-normal">
                                        Allowed: B.Tech or MBA
                                    </span>
                                </legend>

                                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Course">
                                    {COURSES.map((c) => {
                                        const isSelected = course === c;
                                        return (
                                            <label
                                                key={c}
                                                className={`flex flex-col items-center justify-center p-3.5 rounded-xl border-2 cursor-pointer transition-all ${isSelected
                                                    ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 shadow-xs"
                                                    : "border-slate-200 bg-white hover:border-slate-300 text-slate-700"
                                                    }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="course"
                                                    value={c}
                                                    checked={isSelected}
                                                    onChange={(e) => setCourse(e.target.value)}
                                                    className="sr-only"
                                                    aria-checked={isSelected}
                                                />
                                                <span className="text-base font-bold">{c}</span>
                                                <span className="text-[11px] text-slate-500 mt-0.5">
                                                    {c === "B.Tech" ? "Engineering" : "Management"}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                                {errors.course && (
                                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1" role="alert">
                                        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                        {errors.course}
                                    </p>
                                )}
                            </fieldset>

                            {/* Input 2: Exam Rank */}
                            <div>
                                <label
                                    htmlFor="exam-rank"
                                    className="text-sm font-semibold text-slate-800 mb-1 flex items-center justify-between"
                                >
                                    <span>
                                        2. Exam Rank <span className="text-rose-500">*</span>
                                    </span>
                                    <span className="text-xs text-slate-400 font-normal">
                                        Range: 1 to 100,000
                                    </span>
                                </label>

                                <div className="relative">
                                    <input
                                        id="exam-rank"
                                        type="number"
                                        min="1"
                                        max="100000"
                                        step="1"
                                        placeholder="e.g. 10000"
                                        value={examRank}
                                        onChange={(e) => setExamRank(e.target.value)}
                                        aria-describedby="exam-rank-helper exam-rank-error"
                                        aria-invalid={!!errors.examRank}
                                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${errors.examRank
                                            ? "border-rose-300 focus:ring-rose-500 bg-rose-50/20"
                                            : "border-slate-300 focus:ring-indigo-500 focus:border-indigo-500"
                                            }`}
                                    />
                                    {examRank && (
                                        <span className="absolute right-3 top-2.5 text-xs font-semibold text-slate-400">
                                            Rank #{formatRank(Number(examRank))}
                                        </span>
                                    )}
                                </div>

                                <p id="exam-rank-helper" className="text-[11px] text-slate-500 mt-1">
                                    💡 Note: Lower rank numbers indicate higher merit (e.g., Rank 8,500 is better than 12,000).
                                </p>

                                {errors.examRank && (
                                    <p id="exam-rank-error" className="mt-1.5 text-xs text-rose-600 flex items-center gap-1" role="alert">
                                        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                        {errors.examRank}
                                    </p>
                                )}
                            </div>

                            {/* Input 3: Preferred State */}
                            <div>
                                <label
                                    htmlFor="preferred-state"
                                    className="text-sm font-semibold text-slate-800 mb-1 flex items-center justify-between"
                                >
                                    <span>
                                        3. Preferred State <span className="text-rose-500">*</span>
                                    </span>
                                    <span className="text-xs text-slate-400 font-normal">
                                        Any or dataset state
                                    </span>
                                </label>

                                <select
                                    id="preferred-state"
                                    value={preferredState}
                                    onChange={(e) => setPreferredState(e.target.value)}
                                    aria-describedby="preferred-state-helper"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all cursor-pointer"
                                >
                                    {availableStates.map((st) => {
                                        const count = st === "Any"
                                            ? dataset.length
                                            : dataset.filter((c) => c.state === st).length;
                                        return (
                                            <option key={st} value={st}>
                                                {st === "Any" ? "Any State (All Regions)" : `${st} (${count} colleges)`}
                                            </option>
                                        );
                                    })}
                                </select>

                                <p id="preferred-state-helper" className="text-[11px] text-slate-500 mt-1">
                                    Select "Any" to search colleges across all available states.
                                </p>

                                {errors.preferredState && (
                                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1" role="alert">
                                        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                        {errors.preferredState}
                                    </p>
                                )}
                            </div>

                            {/* Input 4: Maximum Annual Fee */}
                            <div>
                                <label
                                    htmlFor="max-annual-fee"
                                    className="text-sm font-semibold text-slate-800 mb-1 flex items-center justify-between"
                                >
                                    <span>
                                        4. Maximum Annual Fee (INR) <span className="text-rose-500">*</span>
                                    </span>
                                    <span className="text-xs text-slate-400 font-normal">
                                        Budget limit
                                    </span>
                                </label>

                                <div className="relative">
                                    <span className="absolute left-3.5 top-2.5 text-sm font-bold text-slate-500">
                                        ₹
                                    </span>
                                    <input
                                        id="max-annual-fee"
                                        type="number"
                                        min="1"
                                        step="5000"
                                        placeholder="e.g. 200000"
                                        value={maxAnnualFee}
                                        onChange={(e) => setMaxAnnualFee(e.target.value)}
                                        aria-describedby="max-fee-helper max-fee-error"
                                        aria-invalid={!!errors.maxAnnualFee}
                                        className={`w-full pl-8 pr-3.5 py-2.5 rounded-xl border text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${errors.maxAnnualFee
                                            ? "border-rose-300 focus:ring-rose-500 bg-rose-50/20"
                                            : "border-slate-300 focus:ring-indigo-500 focus:border-indigo-500"
                                            }`}
                                    />
                                    {maxAnnualFee && Number(maxAnnualFee) > 0 && (
                                        <span className="absolute right-3 top-2.5 text-xs font-semibold text-emerald-600">
                                            {formatINR(Number(maxAnnualFee))}
                                        </span>
                                    )}
                                </div>

                                {/* Quick fee shortcut pills */}
                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                    <span className="text-[11px] text-slate-400">Quick set:</span>
                                    {[120000, 150000, 180000, 200000, 250000].map((fee) => (
                                        <button
                                            key={fee}
                                            type="button"
                                            onClick={() => setMaxAnnualFee(fee.toString())}
                                            className="text-[11px] px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
                                        >
                                            ₹{(fee / 100000).toFixed(1)}L
                                        </button>
                                    ))}
                                </div>

                                <p id="max-fee-helper" className="text-[11px] text-slate-500 mt-1">
                                    Only colleges with annual fee ≤ this amount will be eligible.
                                </p>

                                {errors.maxAnnualFee && (
                                    <p id="max-fee-error" className="mt-1.5 text-xs text-rose-600 flex items-center gap-1" role="alert">
                                        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                        {errors.maxAnnualFee}
                                    </p>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-2 flex flex-col sm:flex-row gap-3">
                                <button
                                    type="submit"
                                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:scale-[0.99]"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    Predict Eligible Colleges
                                </button>

                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-4 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
                                >
                                    Reset
                                </button>
                            </div>
                        </form>

                        {/* Rules Summary Card */}
                        <div className="bg-slate-100/90 rounded-2xl border border-slate-200 p-5 text-xs text-slate-600">
                            <h4 className="font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <span>📋 Official Eligibility Rules</span>
                            </h4>
                            <ol className="space-y-1.5 list-decimal list-inside text-slate-600">
                                <li>
                                    <strong className="text-slate-800">Course Match:</strong> College course equals selected course.
                                </li>
                                <li>
                                    <strong className="text-slate-800">Rank Merit:</strong> Candidate rank ≤ College closing rank.
                                </li>
                                <li>
                                    <strong className="text-slate-800">State Match:</strong> Preferred state is Any, or equals college state.
                                </li>
                                <li>
                                    <strong className="text-slate-800">Fee Budget:</strong> College annual fee ≤ Maximum annual fee.
                                </li>
                            </ol>
                            <div className="mt-3 pt-2.5 border-t border-slate-200 text-slate-600">
                                <strong className="text-slate-800">Sort Rule:</strong> Closing rank ascending (best cutoffs first). Ties broken by annual fee ascending.
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Results List & Summary (7 columns on desktop) */}
                    <div className="lg:col-span-7">
                        <CollegeList
                            colleges={results}
                            candidateRank={examRank ? Number(examRank) : null}
                            maxFee={maxAnnualFee ? Number(maxAnnualFee) : null}
                            hasSearched={hasSearched}
                            onReset={handleReset}
                        />
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
                <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p>
                        © 2026 <strong>AdmissionShala</strong> Mini College Predictor. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}

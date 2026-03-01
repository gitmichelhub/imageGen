import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  usePromptBuilder,
  SECTION_META,
  PRESETS,
  EXAMPLES,
  type SectionKey,
} from '../hooks/usePromptBuilder'
import { useGenerations } from '../hooks/useGenerations'

const SECTION_ORDER: SectionKey[] = ['subject', 'setting', 'details', 'lighting', 'atmosphere', 'style']

const LEAF_COLORS: Record<SectionKey, string> = {
  subject: 'bg-[#4a5c3f]',
  setting: 'bg-[#6d795f]',
  details: 'bg-[#c4724e]',
  lighting: 'bg-[#d4a04e]',
  atmosphere: 'bg-[#7a8e6f]',
  style: 'bg-[#8f6d50]',
}

export function Studio3() {
  const { generations, loading: galleryLoading, addGeneration } = useGenerations()

  const {
    sections,
    updateSection,
    selectPreset,
    synthesizedPrompt,
    isGenerating,
    error,
    handleGenerate,
    clearAll,
  } = usePromptBuilder(addGeneration)

  const [activeStep, setActiveStep] = useState(0)
  const [showTips, setShowTips] = useState(false)
  const [expandedImage, setExpandedImage] = useState<string | null>(null)

  const currentKey = SECTION_ORDER[activeStep]
  const filledCount = SECTION_ORDER.filter((k) => sections[k].trim()).length

  function goNext() {
    if (activeStep < SECTION_ORDER.length - 1) setActiveStep(activeStep + 1)
  }
  function goPrev() {
    if (activeStep > 0) setActiveStep(activeStep - 1)
  }

  return (
    <main className="noise-overlay min-h-screen overflow-hidden bg-[#f5f0e8] px-4 pb-[env(safe-area-inset-bottom,0px)] pt-[max(env(safe-area-inset-top,0px),1.5rem)] text-[#38422f] sm:px-5 md:px-10 md:py-8">
      <div className="pointer-events-none absolute -left-20 top-12 h-60 w-60 rounded-full bg-[#c4724e]/20 blur-2xl" />
      <div className="pointer-events-none absolute bottom-8 right-16 h-80 w-80 rounded-full bg-[#738761]/20 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-['DM_Sans'] text-[10px] uppercase tracking-[0.35em] text-[#6d795f] sm:text-xs">
              Terra Studio
            </p>
            <h1 className="font-['Libre_Baskerville'] text-2xl leading-tight sm:text-4xl md:text-6xl">
              Botanical Prompt Atelier
            </h1>
            <p className="mt-1 hidden font-['DM_Sans'] text-sm text-[#8f8069] sm:block">
              Nurture your prompt one layer at a time, like building a garden
            </p>
          </div>
          <button
            onClick={() => setShowTips(!showTips)}
            className="shrink-0 rounded-full border border-[#6d795f] px-3 py-2 font-['DM_Sans'] text-[10px] uppercase tracking-[0.18em] hover:bg-[#e8dfd3] sm:px-4 sm:text-xs"
          >
            {showTips ? 'Hide' : 'Show'} Guide
          </button>
        </header>

        {/* Guide */}
        <AnimatePresence>
          {showTips && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 grid gap-3 rounded-[1.2rem] border border-[#b5a993] bg-[#fffaf2]/90 p-4 sm:mt-5 sm:gap-4 sm:rounded-[1.5rem] sm:p-5 md:grid-cols-2">
                <div className="rounded-xl border border-[#7aad6a]/40 bg-[#f0f5eb] p-3 sm:rounded-2xl sm:p-4">
                  <p className="font-['DM_Sans'] text-[10px] uppercase tracking-[0.2em] text-[#4a7a3a] sm:text-xs">
                    {EXAMPLES.good.label}
                  </p>
                  <p className="mt-1.5 font-['Libre_Baskerville'] text-xs italic leading-relaxed text-[#5a6a4f] sm:mt-2 sm:text-sm">
                    "{EXAMPLES.good.prompt}"
                  </p>
                </div>
                <div className="rounded-xl border border-[#c4724e]/30 bg-[#f8f0eb] p-3 sm:rounded-2xl sm:p-4">
                  <p className="font-['DM_Sans'] text-[10px] uppercase tracking-[0.2em] text-[#c4724e] sm:text-xs">
                    {EXAMPLES.bad.label}
                  </p>
                  <p className="mt-1.5 font-['Libre_Baskerville'] text-xs italic leading-relaxed text-[#8a6a5a] sm:mt-2 sm:text-sm">
                    "{EXAMPLES.bad.prompt}"
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step indicator -- horizontal scroll on mobile */}
        <div className="-mx-4 mt-6 overflow-x-auto px-4 sm:mx-0 sm:mt-8 sm:overflow-visible sm:px-0">
          <div className="flex items-center justify-start gap-1.5 sm:justify-center sm:gap-2">
            {SECTION_ORDER.map((key, idx) => (
              <button
                key={key}
                onClick={() => setActiveStep(idx)}
                className="group flex shrink-0 flex-col items-center gap-1 sm:gap-1.5"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold transition-all sm:h-9 sm:w-9 sm:text-xs ${
                    sections[key].trim()
                      ? `${LEAF_COLORS[key]} text-white shadow-lg`
                      : idx === activeStep
                        ? 'border-2 border-[#4a5c3f] bg-[#fffaf2] text-[#4a5c3f]'
                        : 'border border-[#b5a993] bg-[#fffaf2] text-[#b5a993] group-hover:border-[#6d795f]'
                  }`}
                >
                  {idx + 1}
                </span>
                <span
                  className={`whitespace-nowrap font-['DM_Sans'] text-[8px] uppercase tracking-[0.12em] sm:text-[9px] sm:tracking-[0.15em] ${
                    key === 'lighting' ? 'font-bold text-[#c4724e]' : 'text-[#8f8069]'
                  }`}
                >
                  {SECTION_META[key].label}
                  {key === 'lighting' ? ' ★' : ''}
                </span>
              </button>
            ))}
          </div>
        </div>

        <section className="mt-5 grid gap-4 sm:mt-6 sm:gap-5 md:grid-cols-[1.1fr_0.9fr]">
          {/* Left: Active step card */}
          <motion.article
            key={currentKey}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-[1.8rem] border border-[#b5a993] bg-[#fffaf2]/90 p-4 shadow-[0_20px_50px_-30px_rgba(98,85,67,0.55)] sm:rounded-[2.5rem] sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-['DM_Sans'] text-[10px] uppercase tracking-[0.2em] text-[#8f8069] sm:text-xs sm:tracking-[0.3em]">
                Step {activeStep + 1}/{SECTION_ORDER.length}:{' '}
                {SECTION_META[currentKey].label}
              </p>
              {currentKey === 'lighting' && (
                <span className="shrink-0 rounded-full bg-[#c4724e] px-2 py-0.5 font-['DM_Sans'] text-[8px] uppercase tracking-[0.1em] text-white sm:px-3 sm:text-[10px] sm:tracking-[0.15em]">
                  Highest Impact
                </span>
              )}
            </div>
            <p className="mt-1.5 font-['Libre_Baskerville'] text-xs italic text-[#6d795f] sm:mt-2 sm:text-sm">
              {SECTION_META[currentKey].tip}
            </p>

            <textarea
              value={sections[currentKey]}
              onChange={(e) => updateSection(currentKey, e.target.value)}
              placeholder={SECTION_META[currentKey].placeholder}
              className="mt-3 h-24 w-full resize-none rounded-[1rem] border border-[#d8cab4] bg-[#fff8ec] p-3 font-['Libre_Baskerville'] text-base leading-relaxed outline-none placeholder:text-[#c4b8a4] sm:mt-4 sm:h-28 sm:rounded-[1.2rem] sm:p-4 sm:text-lg"
            />

            <p className="mt-3 font-['DM_Sans'] text-[9px] uppercase tracking-[0.2em] text-[#8f8069] sm:mt-4 sm:text-[10px] sm:tracking-[0.25em]">
              Quick selections
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5 sm:mt-2 sm:gap-2">
              {PRESETS[currentKey].map((preset) => (
                <button
                  key={preset}
                  onClick={() => selectPreset(currentKey, preset)}
                  className={`rounded-full border px-2.5 py-1.5 font-['DM_Sans'] text-[11px] leading-snug transition active:scale-95 sm:px-3 sm:text-xs ${
                    sections[currentKey] === preset
                      ? 'border-[#4a5c3f] bg-[#4a5c3f] text-white'
                      : 'border-[#9da78f] bg-[#eef1e9] text-[#5a6a4f] hover:bg-[#dde5d5]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between sm:mt-5">
              <button
                onClick={goPrev}
                disabled={activeStep === 0}
                className="min-h-[44px] rounded-full border border-[#b5a993] px-4 py-2 font-['DM_Sans'] text-xs uppercase tracking-[0.15em] text-[#6d795f] active:bg-[#e8dfd3] disabled:opacity-30"
              >
                Previous
              </button>
              <button
                onClick={goNext}
                disabled={activeStep === SECTION_ORDER.length - 1}
                className="min-h-[44px] rounded-full bg-[#4a5c3f] px-5 py-2 font-['DM_Sans'] text-xs uppercase tracking-[0.15em] text-[#f5f0e8] active:bg-[#3a4b30] disabled:opacity-30"
              >
                Next Step
              </button>
            </div>
          </motion.article>

          {/* Right: Live preview + output */}
          <div>
            {/* Synthesized prompt */}
            <div className="rounded-[1.5rem] border border-[#b8ad98] bg-[#fffaf0] p-4 shadow-[0_18px_35px_-28px_rgba(70,59,45,0.6)] sm:rounded-[2rem] sm:p-5">
              <div className="flex items-center justify-between">
                <p className="font-['DM_Sans'] text-[10px] uppercase tracking-[0.2em] text-[#8f8069] sm:text-xs sm:tracking-[0.3em]">
                  Composed Prompt
                </p>
                <span className="font-['DM_Sans'] text-[10px] text-[#6d795f] sm:text-xs">
                  {filledCount}/{SECTION_ORDER.length} layers
                </span>
              </div>

              <div className="mt-2 flex gap-1">
                {SECTION_ORDER.map((key) => (
                  <div
                    key={key}
                    className={`h-1 flex-1 rounded-full transition sm:h-1.5 ${
                      sections[key].trim() ? LEAF_COLORS[key] : 'bg-[#d8cab4]'
                    }`}
                  />
                ))}
              </div>

              <div className="mt-2.5 min-h-[80px] rounded-[0.8rem] border border-[#d8cab4] bg-[#fff8ec] p-3 sm:mt-3 sm:min-h-[120px] sm:rounded-[1rem] sm:p-4">
                <p className="font-['Libre_Baskerville'] text-sm leading-relaxed text-[#4a5040] sm:text-base">
                  {synthesizedPrompt || (
                    <span className="italic text-[#c4b8a4]">
                      Begin with the subject and watch your prompt grow organically...
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Error message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-2.5 overflow-hidden rounded-xl border border-[#c4724e]/40 bg-[#f8f0eb] p-3 sm:mt-3 sm:rounded-2xl"
                >
                  <p className="font-['DM_Sans'] text-xs text-[#c4724e]">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="mt-3 grid gap-2 sm:mt-4">
              <button
                onClick={handleGenerate}
                disabled={!synthesizedPrompt || isGenerating}
                className="min-h-[48px] rounded-full bg-[#4a5c3f] px-6 py-3 font-['DM_Sans'] text-sm uppercase tracking-[0.2em] text-[#f5f0e8] transition active:bg-[#3a4b30] disabled:opacity-40 sm:hover:bg-[#3a4b30]"
              >
                {isGenerating ? 'Growing Image (~30s)...' : 'Cultivate Image'}
              </button>
              <button
                onClick={clearAll}
                className="min-h-[44px] rounded-full border border-[#b5a993] px-4 py-2 font-['DM_Sans'] text-xs uppercase tracking-[0.15em] text-[#8f8069] active:bg-[#e8dfd3] sm:hover:bg-[#e8dfd3]"
              >
                Clear Garden
              </button>
            </div>

            {/* Gallery */}
            <div className="mt-5">
              <p className="font-['DM_Sans'] text-[10px] uppercase tracking-[0.2em] text-[#8f8069] sm:text-xs sm:tracking-[0.3em]">
                Gallery
                {galleryLoading && (
                  <span className="ml-2 text-[#b5a993]">loading...</span>
                )}
              </p>

              {generations.length === 0 && !galleryLoading && (
                <p className="mt-3 font-['Libre_Baskerville'] text-sm italic text-[#c4b8a4]">
                  No images yet. Build a prompt and cultivate your first image.
                </p>
              )}

              <div className="mt-3 grid gap-3">
                {generations.map((gen) => (
                  <motion.div
                    key={gen.id}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="group overflow-hidden rounded-[1.5rem] border border-[#b8ad98] bg-[#fffaf0] p-2.5 shadow-[0_18px_35px_-28px_rgba(70,59,45,0.6)] sm:rounded-[2rem] sm:p-3"
                  >
                    <button
                      onClick={() =>
                        setExpandedImage(expandedImage === gen.id ? null : gen.id)
                      }
                      className="w-full text-left"
                    >
                      <img
                        src={gen.image_url}
                        alt={gen.prompt}
                        loading="lazy"
                        className={`w-full rounded-[1.2rem] object-cover transition-all sm:rounded-[1.5rem] ${
                          expandedImage === gen.id ? 'max-h-[500px] sm:max-h-[600px]' : 'max-h-40 sm:max-h-48'
                        }`}
                      />
                    </button>
                    <AnimatePresence>
                      {expandedImage === gen.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="mt-2 font-['Libre_Baskerville'] text-xs italic leading-relaxed text-[#5a6a4f] sm:text-sm">
                            {gen.prompt}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <p className="mt-1.5 font-['DM_Sans'] text-[9px] uppercase tracking-[0.15em] text-[#6d795f] sm:mt-2 sm:text-[10px] sm:tracking-[0.18em]">
                      {new Date(gen.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

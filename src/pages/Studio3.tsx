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
    <main className="noise-overlay min-h-screen overflow-hidden bg-[#f5f0e8] px-5 py-8 text-[#38422f] md:px-10">
      <div className="pointer-events-none absolute -left-20 top-12 h-60 w-60 rounded-full bg-[#c4724e]/20 blur-2xl" />
      <div className="pointer-events-none absolute bottom-8 right-16 h-80 w-80 rounded-full bg-[#738761]/20 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-['DM_Sans'] text-xs uppercase tracking-[0.35em] text-[#6d795f]">
              Terra Studio
            </p>
            <h1 className="font-['Libre_Baskerville'] text-4xl leading-tight md:text-6xl">
              Botanical Prompt Atelier
            </h1>
            <p className="mt-1 font-['DM_Sans'] text-sm text-[#8f8069]">
              Nurture your prompt one layer at a time, like building a garden
            </p>
          </div>
          <button
            onClick={() => setShowTips(!showTips)}
            className="rounded-full border border-[#6d795f] px-4 py-2 font-['DM_Sans'] text-xs uppercase tracking-[0.18em] hover:bg-[#e8dfd3]"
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
              <div className="mt-5 grid gap-4 rounded-[1.5rem] border border-[#b5a993] bg-[#fffaf2]/90 p-5 md:grid-cols-2">
                <div className="rounded-2xl border border-[#7aad6a]/40 bg-[#f0f5eb] p-4">
                  <p className="font-['DM_Sans'] text-xs uppercase tracking-[0.2em] text-[#4a7a3a]">
                    {EXAMPLES.good.label}
                  </p>
                  <p className="mt-2 font-['Libre_Baskerville'] text-sm italic leading-relaxed text-[#5a6a4f]">
                    "{EXAMPLES.good.prompt}"
                  </p>
                </div>
                <div className="rounded-2xl border border-[#c4724e]/30 bg-[#f8f0eb] p-4">
                  <p className="font-['DM_Sans'] text-xs uppercase tracking-[0.2em] text-[#c4724e]">
                    {EXAMPLES.bad.label}
                  </p>
                  <p className="mt-2 font-['Libre_Baskerville'] text-sm italic leading-relaxed text-[#8a6a5a]">
                    "{EXAMPLES.bad.prompt}"
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step indicator */}
        <div className="mt-8 flex items-center justify-center gap-2">
          {SECTION_ORDER.map((key, idx) => (
            <button
              key={key}
              onClick={() => setActiveStep(idx)}
              className="group flex flex-col items-center gap-1.5"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all ${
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
                className={`font-['DM_Sans'] text-[9px] uppercase tracking-[0.15em] ${
                  key === 'lighting' ? 'font-bold text-[#c4724e]' : 'text-[#8f8069]'
                }`}
              >
                {SECTION_META[key].label}
                {key === 'lighting' ? ' ★' : ''}
              </span>
            </button>
          ))}
        </div>

        <section className="mt-6 grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
          {/* Left: Active step card */}
          <motion.article
            key={currentKey}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-[2.5rem] border border-[#b5a993] bg-[#fffaf2]/90 p-6 shadow-[0_20px_50px_-30px_rgba(98,85,67,0.55)]"
          >
            <div className="flex items-center justify-between">
              <p className="font-['DM_Sans'] text-xs uppercase tracking-[0.3em] text-[#8f8069]">
                Step {activeStep + 1} of {SECTION_ORDER.length}:{' '}
                {SECTION_META[currentKey].label}
              </p>
              {currentKey === 'lighting' && (
                <span className="rounded-full bg-[#c4724e] px-3 py-0.5 font-['DM_Sans'] text-[10px] uppercase tracking-[0.15em] text-white">
                  Highest Impact
                </span>
              )}
            </div>
            <p className="mt-2 font-['Libre_Baskerville'] text-sm italic text-[#6d795f]">
              {SECTION_META[currentKey].tip}
            </p>

            <textarea
              value={sections[currentKey]}
              onChange={(e) => updateSection(currentKey, e.target.value)}
              placeholder={SECTION_META[currentKey].placeholder}
              className="mt-4 h-28 w-full resize-none rounded-[1.2rem] border border-[#d8cab4] bg-[#fff8ec] p-4 font-['Libre_Baskerville'] text-lg leading-relaxed outline-none placeholder:text-[#c4b8a4]"
            />

            <p className="mt-4 font-['DM_Sans'] text-[10px] uppercase tracking-[0.25em] text-[#8f8069]">
              Quick selections
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS[currentKey].map((preset) => (
                <button
                  key={preset}
                  onClick={() => selectPreset(currentKey, preset)}
                  className={`rounded-full border px-3 py-1.5 font-['DM_Sans'] text-xs transition ${
                    sections[currentKey] === preset
                      ? 'border-[#4a5c3f] bg-[#4a5c3f] text-white'
                      : 'border-[#9da78f] bg-[#eef1e9] text-[#5a6a4f] hover:bg-[#dde5d5]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                onClick={goPrev}
                disabled={activeStep === 0}
                className="rounded-full border border-[#b5a993] px-4 py-2 font-['DM_Sans'] text-xs uppercase tracking-[0.15em] text-[#6d795f] disabled:opacity-30"
              >
                Previous
              </button>
              <button
                onClick={goNext}
                disabled={activeStep === SECTION_ORDER.length - 1}
                className="rounded-full bg-[#4a5c3f] px-5 py-2 font-['DM_Sans'] text-xs uppercase tracking-[0.15em] text-[#f5f0e8] disabled:opacity-30"
              >
                Next Step
              </button>
            </div>
          </motion.article>

          {/* Right: Live preview + output */}
          <div>
            {/* Synthesized prompt */}
            <div className="rounded-[2rem] border border-[#b8ad98] bg-[#fffaf0] p-5 shadow-[0_18px_35px_-28px_rgba(70,59,45,0.6)]">
              <div className="flex items-center justify-between">
                <p className="font-['DM_Sans'] text-xs uppercase tracking-[0.3em] text-[#8f8069]">
                  Composed Prompt
                </p>
                <span className="font-['DM_Sans'] text-xs text-[#6d795f]">
                  {filledCount}/{SECTION_ORDER.length} layers
                </span>
              </div>

              <div className="mt-2 flex gap-1.5">
                {SECTION_ORDER.map((key) => (
                  <div
                    key={key}
                    className={`h-1.5 flex-1 rounded-full transition ${
                      sections[key].trim() ? LEAF_COLORS[key] : 'bg-[#d8cab4]'
                    }`}
                  />
                ))}
              </div>

              <div className="mt-3 min-h-[120px] rounded-[1rem] border border-[#d8cab4] bg-[#fff8ec] p-4">
                <p className="font-['Libre_Baskerville'] text-base leading-relaxed text-[#4a5040]">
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
                  className="mt-3 overflow-hidden rounded-2xl border border-[#c4724e]/40 bg-[#f8f0eb] p-3"
                >
                  <p className="font-['DM_Sans'] text-xs text-[#c4724e]">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="mt-4 grid gap-2">
              <button
                onClick={handleGenerate}
                disabled={!synthesizedPrompt || isGenerating}
                className="rounded-full bg-[#4a5c3f] px-6 py-3 font-['DM_Sans'] text-sm uppercase tracking-[0.2em] text-[#f5f0e8] transition hover:bg-[#3a4b30] disabled:opacity-40"
              >
                {isGenerating ? 'Growing Image (this takes ~30s)...' : 'Cultivate Image'}
              </button>
              <button
                onClick={clearAll}
                className="rounded-full border border-[#b5a993] px-4 py-2 font-['DM_Sans'] text-xs uppercase tracking-[0.15em] text-[#8f8069] hover:bg-[#e8dfd3]"
              >
                Clear Garden
              </button>
            </div>

            {/* Gallery */}
            <div className="mt-5">
              <p className="font-['DM_Sans'] text-xs uppercase tracking-[0.3em] text-[#8f8069]">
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
                    className="group overflow-hidden rounded-[2rem] border border-[#b8ad98] bg-[#fffaf0] p-3 shadow-[0_18px_35px_-28px_rgba(70,59,45,0.6)]"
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
                        className={`w-full rounded-[1.5rem] object-cover transition-all ${
                          expandedImage === gen.id ? 'max-h-[600px]' : 'max-h-48'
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
                          <p className="mt-2 font-['Libre_Baskerville'] text-sm italic leading-relaxed text-[#5a6a4f]">
                            {gen.prompt}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <p className="mt-2 font-['DM_Sans'] text-[10px] uppercase tracking-[0.18em] text-[#6d795f]">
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

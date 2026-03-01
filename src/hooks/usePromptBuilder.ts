import { useCallback, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Generation } from './useGenerations'

export interface PromptSection {
  label: string
  placeholder: string
  value: string
  presets: string[]
}

export type SectionKey = 'subject' | 'setting' | 'details' | 'lighting' | 'atmosphere' | 'style'

export const SECTION_META: Record<SectionKey, { label: string; placeholder: string; tip: string }> = {
  subject: {
    label: 'Subject',
    placeholder: 'What is the image about?',
    tip: 'Front-load the most important element. Describe the main subject first.',
  },
  setting: {
    label: 'Setting',
    placeholder: 'Where does the scene take place?',
    tip: 'Ground the subject in a specific place for stronger composition.',
  },
  details: {
    label: 'Details',
    placeholder: 'Specific visual elements, textures, materials...',
    tip: 'Each detail should add visual information. Avoid filler.',
  },
  lighting: {
    label: 'Lighting',
    placeholder: 'How does light shape the scene?',
    tip: 'Lighting has the single greatest impact on output quality. Describe source, quality, direction, and temperature.',
  },
  atmosphere: {
    label: 'Atmosphere',
    placeholder: 'Mood and emotional tone...',
    tip: 'Set the emotional register of the image.',
  },
  style: {
    label: 'Style & Film',
    placeholder: 'e.g. Shot on 35mm film (Kodak Portra 400)...',
    tip: 'Adding explicit style/mood descriptors enhances consistency.',
  },
}

export const PRESETS: Record<SectionKey, string[]> = {
  subject: [
    'A weathered fisherman in his late sixties',
    'A young woman with flowing auburn hair',
    'An abandoned Art Deco theater',
    'A sleek black cat perched on a windowsill',
    'A lone astronaut on a barren planet',
    'A child blowing dandelion seeds into the wind',
  ],
  setting: [
    'stands at the bow of a small wooden boat on a misty lake',
    'sits in a dimly lit café corner beside fogged windows',
    'in a vast desert at twilight, dunes stretching to the horizon',
    'on a rain-soaked city rooftop overlooking neon signs',
    'in a sunlit greenhouse filled with tropical plants',
    'inside a cavernous brutalist concrete hall',
  ],
  details: [
    'wearing a salt-stained wool sweater, hands gripping frayed rope',
    'a single red rose on the table, steam rising from a coffee cup',
    'cracked marble columns, peeling gold leaf wallpaper',
    'sharp tailoring, silver accessories, wet studio floor',
    'scattered paintbrushes, half-finished canvas, turpentine jars',
    'moss-covered stones, wildflowers pushing through cracked pavement',
  ],
  lighting: [
    'soft, diffused natural light filtering through sheer curtains',
    'dramatic side lighting creating deep shadows and highlights',
    'golden hour backlighting with lens flare',
    'overcast light creating even, shadow-free illumination',
    'harsh neon light reflecting off wet pavement',
    'candlelight flickering across textured surfaces',
    'studio strobe with butterfly lighting pattern',
    'moonlight casting long blue shadows',
    'dappled sunlight through a dense tree canopy',
    'warm tungsten glow from a single desk lamp',
  ],
  atmosphere: [
    'creating a sense of quiet determination and solitude',
    'evoking nostalgia and bittersweet memories',
    'charged with electric energy and anticipation',
    'serene, romantic, grounded',
    'mysterious and slightly unsettling',
    'joyful and spontaneous',
  ],
  style: [
    'Shot on 35mm film (Kodak Portra 400) with shallow depth of field',
    'Style: Luxury lifestyle editorial. Mood: Serene, romantic',
    'Style: Dark moody cinema with desaturated tones',
    'Style: Minimalist Japanese aesthetic, wabi-sabi',
    'Shot on medium format (Hasselblad 500C), razor-sharp subject, creamy bokeh',
    'Style: Country chic meets luxury lifestyle editorial',
  ],
}

export const EXAMPLES = {
  good: {
    label: 'Flowing prose (recommended)',
    prompt:
      'A woman with short, blonde hair is posing against a light, neutral background. She is wearing colorful earrings and a necklace, resting her chin on her hand. The image has a soft, warm tone with a minimalist style.',
  },
  bad: {
    label: 'Keyword list (avoid)',
    prompt:
      'woman, blonde, short hair, neutral background, earrings, colorful, necklace, hand on chin, portrait, soft lighting',
  },
}

export function usePromptBuilder(onGenerated?: (gen: Generation) => void) {
  const [sections, setSections] = useState<Record<SectionKey, string>>({
    subject: '',
    setting: '',
    details: '',
    lighting: '',
    atmosphere: '',
    style: '',
  })

  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateSection = useCallback((key: SectionKey, value: string) => {
    setSections((prev) => ({ ...prev, [key]: value }))
  }, [])

  const appendToSection = useCallback((key: SectionKey, preset: string) => {
    setSections((prev) => {
      const current = prev[key].trim()
      if (current.includes(preset)) return prev
      const separator = current ? ', ' : ''
      return { ...prev, [key]: current + separator + preset.toLowerCase() }
    })
  }, [])

  const selectPreset = useCallback((key: SectionKey, preset: string) => {
    setSections((prev) => ({ ...prev, [key]: preset }))
  }, [])

  const synthesizedPrompt = useMemo(() => {
    const parts: string[] = []
    const { subject, setting, details, lighting, atmosphere, style } = sections

    if (subject.trim()) {
      let sentence = subject.trim()
      if (setting.trim()) {
        sentence += ' ' + setting.trim()
      }
      if (!sentence.endsWith('.')) sentence += '.'
      parts.push(sentence)
    }

    if (details.trim()) {
      let d = details.trim()
      if (!d.endsWith('.')) d += '.'
      parts.push(d)
    }

    if (lighting.trim()) {
      let l = lighting.trim()
      if (!l.match(/^[A-Z]/)) {
        l = l.charAt(0).toUpperCase() + l.slice(1)
      }
      if (!l.endsWith('.')) l += '.'
      parts.push(l)
    }

    if (atmosphere.trim()) {
      let a = atmosphere.trim()
      if (!a.match(/^[A-Z]/)) {
        a = a.charAt(0).toUpperCase() + a.slice(1)
      }
      if (!a.endsWith('.')) a += '.'
      parts.push(a)
    }

    if (style.trim()) {
      parts.push(style.trim())
    }

    return parts.join(' ')
  }, [sections])

  const handleGenerate = useCallback(async () => {
    if (!synthesizedPrompt.trim()) return

    setIsGenerating(true)
    setError(null)

    try {
      const { data, error: fnError } = await supabase.functions.invoke('generate-image', {
        body: {
          prompt: synthesizedPrompt,
          lighting: sections.lighting || null,
          style: sections.style || null,
          width: 1024,
          height: 768,
        },
      })

      if (fnError) throw new Error(fnError.message)
      if (data?.error) throw new Error(data.error)

      onGenerated?.(data as Generation)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed'
      setError(msg)
      console.error('Generation error:', msg)
    } finally {
      setIsGenerating(false)
    }
  }, [synthesizedPrompt, sections.lighting, sections.style, onGenerated])

  const clearAll = useCallback(() => {
    setSections({
      subject: '',
      setting: '',
      details: '',
      lighting: '',
      atmosphere: '',
      style: '',
    })
    setError(null)
  }, [])

  return {
    sections,
    updateSection,
    appendToSection,
    selectPreset,
    synthesizedPrompt,
    isGenerating,
    error,
    handleGenerate,
    clearAll,
    sectionKeys: ['subject', 'setting', 'details', 'lighting', 'atmosphere', 'style'] as SectionKey[],
  }
}

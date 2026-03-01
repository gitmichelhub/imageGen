import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'motion/react'

const CORRECT_PIN = '1234'
const STORAGE_KEY = 'pin_verified'
const PIN_LENGTH = 4

export function PinGate({ children }: { children: ReactNode }) {
  const [verified, setVerified] = useState(() => sessionStorage.getItem(STORAGE_KEY) === 'true')
  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(''))
  const [shake, setShake] = useState(false)
  const [error, setError] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (!verified) inputRefs.current[0]?.focus()
  }, [verified])

  const checkPin = useCallback(
    (newDigits: string[]) => {
      const pin = newDigits.join('')
      if (pin.length === PIN_LENGTH) {
        if (pin === CORRECT_PIN) {
          sessionStorage.setItem(STORAGE_KEY, 'true')
          setVerified(true)
        } else {
          setShake(true)
          setError(true)
          setTimeout(() => {
            setDigits(Array(PIN_LENGTH).fill(''))
            setShake(false)
            setError(false)
            inputRefs.current[0]?.focus()
          }, 600)
        }
      }
    },
    [],
  )

  const handleChange = useCallback(
    (index: number, value: string) => {
      const char = value.replace(/\D/g, '').slice(-1)
      const newDigits = [...digits]
      newDigits[index] = char
      setDigits(newDigits)

      if (char && index < PIN_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus()
      }

      checkPin(newDigits)
    },
    [digits, checkPin],
  )

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent) => {
      if (e.key === 'Backspace' && !digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus()
      }
    },
    [digits],
  )

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      e.preventDefault()
      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, PIN_LENGTH)
      if (!pasted) return
      const newDigits = Array(PIN_LENGTH).fill('')
      for (let i = 0; i < pasted.length; i++) {
        newDigits[i] = pasted[i]
      }
      setDigits(newDigits)
      const focusIdx = Math.min(pasted.length, PIN_LENGTH - 1)
      inputRefs.current[focusIdx]?.focus()
      checkPin(newDigits)
    },
    [checkPin],
  )

  if (verified) return <>{children}</>

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f5f0e8] px-6">
      <div className="pointer-events-none absolute -left-20 top-12 h-60 w-60 rounded-full bg-[#c4724e]/15 blur-2xl" />
      <div className="pointer-events-none absolute bottom-8 right-16 h-80 w-80 rounded-full bg-[#738761]/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-sm text-center"
      >
        <p className="font-['DM_Sans'] text-[10px] uppercase tracking-[0.35em] text-[#6d795f] sm:text-xs">
          Terra Studio
        </p>
        <h1 className="mt-2 font-['Libre_Baskerville'] text-2xl text-[#38422f] sm:text-3xl">
          Enter PIN
        </h1>
        <p className="mt-2 font-['DM_Sans'] text-xs text-[#8f8069] sm:text-sm">
          Enter the 4-digit code to access the studio
        </p>

        <motion.div
          animate={shake ? { x: [-12, 12, -8, 8, -4, 4, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="mt-6 flex justify-center gap-2.5 sm:mt-8 sm:gap-3"
        >
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el }}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={i === 0 ? handlePaste : undefined}
              className={`h-14 w-12 rounded-xl border-2 bg-[#fffaf2] text-center font-['Libre_Baskerville'] text-xl outline-none transition sm:h-16 sm:w-14 sm:rounded-2xl sm:text-2xl ${
                error
                  ? 'border-[#c4724e] text-[#c4724e]'
                  : digit
                    ? 'border-[#4a5c3f] text-[#38422f]'
                    : 'border-[#d8cab4] text-[#38422f] focus:border-[#4a5c3f]'
              }`}
            />
          ))}
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 font-['DM_Sans'] text-sm text-[#c4724e]"
            >
              Incorrect PIN
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

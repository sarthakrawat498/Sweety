import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'

import { ApiError } from '../../api/http.js'
import {
  createReadingFormSchema,
  type ReadingFormInput,
} from './reading.schemas.js'
import {
  readingSlotLabels,
  readingSlots,
  type ReadingItem,
} from './reading.types.js'

interface ReadingFormProps {
  defaultDate: string
  today: string
  reading?: ReadingItem | null
  onSubmit(input: ReadingFormInput): Promise<void>
  onCancel?: () => void
}

export function ReadingForm({
  defaultDate,
  today,
  reading,
  onSubmit,
  onCancel,
}: ReadingFormProps) {
  const schema = useMemo(() => createReadingFormSchema(today), [today])
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReadingFormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: reading?.date ?? defaultDate,
      slot: reading?.slot ?? 'MORNING_FASTING',
      value: reading?.value,
    },
  })

  const submit = handleSubmit(async (input) => {
    setFormError(null)
    try {
      await onSubmit(input)
      if (!reading) {
        reset({
          date: defaultDate,
          slot: 'MORNING_FASTING',
          value: undefined,
        })
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        for (const field of ['date', 'slot', 'value'] as const) {
          if (error.fields[field]) {
            setError(field, { message: error.fields[field] })
          }
        }
        setFormError(error.message)
        return
      }
      setFormError('Unable to save this reading. Please try again.')
    }
  })

  return (
    <form
      className="reading-form"
      onSubmit={(event) => void submit(event)}
      noValidate
    >
      <div className="section-heading compact-heading">
        <div>
          <p className="eyebrow">
            {reading ? 'Editing reading' : 'New reading'}
          </p>
          <h2>{reading ? 'Update glucose reading' : 'Add glucose reading'}</h2>
        </div>
        {reading && onCancel ? (
          <button className="text-button" type="button" onClick={onCancel}>
            Cancel edit
          </button>
        ) : null}
      </div>

      {formError ? (
        <div className="form-alert" role="alert">
          {formError}
        </div>
      ) : null}

      <div className="reading-form-grid">
        <div className="field">
          <label htmlFor="reading-date">Date</label>
          <input
            id="reading-date"
            type="date"
            max={today}
            aria-invalid={Boolean(errors.date)}
            {...register('date')}
          />
          {errors.date ? (
            <span className="field-error">{errors.date.message}</span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="reading-slot">Time slot</label>
          <select
            id="reading-slot"
            aria-invalid={Boolean(errors.slot)}
            {...register('slot')}
          >
            {readingSlots.map((slot) => (
              <option key={slot} value={slot}>
                {readingSlotLabels[slot]}
              </option>
            ))}
          </select>
          {errors.slot ? (
            <span className="field-error">{errors.slot.message}</span>
          ) : null}
        </div>

        <div className="field value-field">
          <label htmlFor="reading-value">Glucose value</label>
          <div className="input-suffix">
            <input
              id="reading-value"
              type="number"
              min="40"
              max="600"
              step="1"
              inputMode="numeric"
              aria-invalid={Boolean(errors.value)}
              {...register('value', {
                setValueAs: (value: string) =>
                  value === '' ? undefined : Number(value),
              })}
            />
            <span>mg/dl</span>
          </div>
          {errors.value ? (
            <span className="field-error">{errors.value.message}</span>
          ) : null}
        </div>
      </div>

      <button
        className="button button-primary reading-submit"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Saving…' : reading ? 'Save changes' : 'Add reading'}
      </button>
    </form>
  )
}

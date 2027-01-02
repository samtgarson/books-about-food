'use client'

import cn from 'classnames'
import { Form as RForm } from 'radix-ui'
import {
  ComponentProps,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react'
import z from 'zod'
import { ErrorMessage } from '../atoms/error-message'
import { FormContext, FormErrors, FormStyleVariant } from './context'

export type FormAction<S = unknown> = (values: S) => Promise<FormErrors | void>

export interface FormProps<
  T extends z.ZodType | undefined = undefined
> extends Omit<ComponentProps<typeof RForm.Root>, 'action'> {
  action?: T extends undefined ? FormAction : FormAction<z.infer<T>>
  naked?: boolean
  successMessage?: ReactNode
  schema?: T
  variant?: FormStyleVariant
  autoSubmit?: boolean
}

export function Form<T extends z.ZodType | undefined = undefined>({
  className,
  action,
  naked = false,
  successMessage,
  children,
  schema,
  variant = 'default',
  autoSubmit = false,
  ...props
}: FormProps<T>) {
  const [state, setState] = useState({})
  const [errors, setErrors] = useState<FormErrors>()
  const formRef = useRef<HTMLFormElement>(null)
  const [success, setSuccess] = useState(false)

  const wrappedAction = useCallback(
    async (data: FormData) => {
      if (!action) return
      // Not done with Radix's onClearServerErrors: React resets the form after
      // every action, which would clear the errors that action just returned
      setErrors(undefined)
      let errors: FormErrors | void = undefined
      const values = Object.fromEntries(data.entries())
      if (!schema) {
        errors = await action(values)
      } else {
        const parsed = z.safeParse(schema, values)
        if (!parsed.success) return setErrors(parseZodError(parsed.error))
        errors = await action(parsed.data)
      }

      if (errors) setErrors(errors)
      else {
        formRef.current?.reset()
        if (!autoSubmit) setSuccess(true)
      }
    },
    [action, schema, autoSubmit]
  )

  useEffect(() => {
    const changeHandler = async (event: Event) => {
      if (!(event.target instanceof HTMLInputElement)) return
      if (event.target.type === 'hidden') return
      const form = event.target.form
      if (!form || form !== formRef.current) return

      const raw = new FormData(form)
      const formData = Object.fromEntries(raw.entries())
      setState(formData)
      setErrors(undefined)
      if (autoSubmit) formRef.current?.requestSubmit()
    }

    const keyHandler = (e: KeyboardEvent) => {
      if (!formRef.current || !(e.target instanceof HTMLElement)) return
      if (!formRef.current.contains(e.target)) return

      if (e.key === 'Enter' && e.metaKey) formRef.current?.requestSubmit()
    }

    document.addEventListener('change', changeHandler)
    document.addEventListener('keydown', keyHandler)
    return () => {
      document.removeEventListener('change', changeHandler)
      document.removeEventListener('keydown', keyHandler)
    }
  }, [autoSubmit, successMessage])

  return (
    <FormContext.Provider value={{ state, errors, variant, setErrors }}>
      <RForm.Root
        {...props}
        ref={formRef}
        action={typeof action === 'string' ? action : wrappedAction}
        className={cn(
          // Give an error its own line above buttons that sit side by side
          '[&_.flex:not(.flex-col):has(>[data-error-message])]:flex-wrap',
          '[&_.flex:not(.flex-col)>[data-error-message]]:order-first',
          !naked && 'flex w-full max-w-xl flex-col gap-4',
          className
        )}
      >
        {errors?.BASE && <ErrorMessage>{errors.BASE.message}</ErrorMessage>}
        {success && successMessage ? successMessage : children}
      </RForm.Root>
    </FormContext.Provider>
  )
}

function parseZodError(e: z.ZodError): FormErrors {
  return e.issues.reduce((acc, curr) => {
    const key = curr.path[0]?.toString()
    if (!key) return acc
    acc[key] = { message: curr.message }
    return acc
  }, {} as FormErrors)
}

'use client'

import { Form } from 'radix-ui'
import { useFormStatus } from 'react-dom'
import { Button, ButtonProps } from '../atoms/button'
import { ErrorMessage } from '../atoms/error-message'
import { useForm } from './context'

export function Submit({ variant = 'dark', ...props }: ButtonProps) {
  const { pending } = useFormStatus()
  const { errors } = useForm()

  return (
    <>
      {errors && '_' in errors && (
        <ErrorMessage>{errors._.message}</ErrorMessage>
      )}
      <Form.Submit asChild>
        <Button {...props} loading={pending} variant={variant} />
      </Form.Submit>
    </>
  )
}

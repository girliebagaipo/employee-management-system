
import { useState, type FormEvent } from 'react'
import {
    Button,
    CloseButton,
    Dialog,
    Field,
    Input,
    Portal,
    SimpleGrid,
    Text,
} from '@chakra-ui/react'

import {
    EMPTY_EMPLOYEE_FORM,
    EMPLOYEE_FIELDS,
    type Employee,
    type EmployeeFormValues,
} from '@/types/employee'

interface EmployeeFormDialogProps {
    open: boolean
    employee: Employee | null
    onClose: () => void
    onSubmit: (values: EmployeeFormValues) => Promise<void>
}

type FormErrors = Partial<Record<keyof EmployeeFormValues, string>>

export default function EmployeeFormDialog({
    open,
    employee,
    onClose,
    onSubmit,
}: EmployeeFormDialogProps) {
    const [values, setValues] = useState<EmployeeFormValues>(() =>
        employee
            ? {
                  f_name: employee.f_name ?? '',
                  m_name: employee.m_name ?? '',
                  l_name: employee.l_name ?? '',
                  ext_name: employee.ext_name ?? '',
                  email: employee.email ?? '',
                  phone: employee.phone ?? '',
              }
            : { ...EMPTY_EMPLOYEE_FORM }
    )

    const [errors, setErrors] = useState<FormErrors>({})
    const [saving, setSaving] = useState(false)
    const [submitError, setSubmitError] = useState('')

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {}

        EMPLOYEE_FIELDS.forEach((field) => {
            const value = String(values[field.key] ?? '').trim()

            if (field.required && !value) {
                newErrors[field.key] = `${field.label} is required.`
                return
            }

            if (field.key === 'email' && value) {
                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

                if (!emailPattern.test(value)) {
                    newErrors.email = 'Please enter a valid email address.'
                }
            }

            if (field.key === 'phone' && value) {
                const normalizedPhone = value.replace(/[\s()-]/g, '')

                if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
                    newErrors.phone =
                        'Enter a valid phone number (7–15 digits).'
                }
            }
        })

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleChange = (
        key: keyof EmployeeFormValues,
        value: string
    ) => {
        setValues((prev) => ({ ...prev, [key]: value }))

        setErrors((prev) => {
            const updated = { ...prev }
            delete updated[key]
            return updated
        })

        setSubmitError('')
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (saving || !validateForm()) return

        setSaving(true)
        setSubmitError('')

        try {
            const cleanedValues = Object.fromEntries(
                Object.entries(values).map(([key, value]) => [
                    key,
                    typeof value === 'string' ? value.trim() : value,
                ])
            ) as EmployeeFormValues

            await onSubmit(cleanedValues)
            onClose()
        } catch (error) {
            console.error('Employee save failed:', error)

            setSubmitError(
                error instanceof Error
                    ? error.message
                    : 'Unable to save employee. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(details) => {
                if (!details.open && !saving) onClose()
            }}
            placement='center'
        >
            <Portal>
                <Dialog.Backdrop />

                <Dialog.Positioner px='1rem'>
                    <Dialog.Content maxW='32rem' borderRadius='sm'>
                        <form onSubmit={handleSubmit} noValidate>
                            <Dialog.Header>
                                <Dialog.Title fontSize='1.125rem'>
                                    {employee
                                        ? 'Update Employee'
                                        : 'Add Employee'}
                                </Dialog.Title>
                            </Dialog.Header>

                            <Dialog.Body>
                                <SimpleGrid
                                    columns={{ base: 1, md: 2 }}
                                    gap='0.875rem'
                                >
                                    {EMPLOYEE_FIELDS.map((field) => (
                                        <Field.Root
                                            key={field.key}
                                            required={field.required}
                                            invalid={Boolean(errors[field.key])}
                                        >
                                            <Field.Label fontSize='0.8125rem'>
                                                {field.label}
                                                {field.required ? ' *' : ''}
                                            </Field.Label>

                                            <Input
                                                type={field.type ?? 'text'}
                                                value={values[field.key] ?? ''}
                                                onChange={(e) =>
                                                    handleChange(
                                                        field.key,
                                                        e.target.value
                                                    )
                                                }
                                                placeholder={field.placeholder}
                                                h='2.5rem'
                                                fontSize='0.875rem'
                                                disabled={saving}
                                            />

                                            {errors[field.key] && (
                                                <Field.ErrorText>
                                                    {errors[field.key]}
                                                </Field.ErrorText>
                                            )}
                                        </Field.Root>
                                    ))}
                                </SimpleGrid>

                                {submitError && (
                                    <Text
                                        color='red.500'
                                        fontSize='sm'
                                        mt='3'
                                    >
                                        {submitError}
                                    </Text>
                                )}
                            </Dialog.Body>

                            <Dialog.Footer gap='0.5rem'>
                                <Button
                                    type='button'
                                    variant='outline'
                                    size='sm'
                                    onClick={onClose}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type='submit'
                                    size='sm'
                                    loading={saving}
                                    disabled={saving}
                                >
                                    {employee ? 'Update' : 'Add'}
                                </Button>
                            </Dialog.Footer>

                            <Dialog.CloseTrigger asChild>
                                <CloseButton size='sm' disabled={saving} />
                            </Dialog.CloseTrigger>
                        </form>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    )
}

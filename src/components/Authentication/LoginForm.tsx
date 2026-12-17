
import { useState, type FormEvent } from 'react'
import {
    Box,
    Button,
    Field,
    Heading,
    IconButton,
    Input,
    Link,
    Stack,
    Text,
} from '@chakra-ui/react'
import { LuEye, LuEyeOff } from 'react-icons/lu'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

type LoginValues = {
    email: string
    password: string
}

const LOGIN_FIELDS = [
    {
        name: 'email' as const,
        label: 'Email',
        type: 'email',
        placeholder: 'name@company.com',
        autoComplete: 'email',
    },
    {
        name: 'password' as const,
        label: 'Password',
        type: 'password',
        placeholder: 'Enter your password',
        autoComplete: 'current-password',
    },
]

export default function LoginForm() {
    const navigate = useNavigate()

    const [values, setValues] = useState<LoginValues>({
        email: '',
        password: '',
    })

    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isRecovering, setIsRecovering] = useState(false)

    const handleChange = (name: keyof LoginValues, value: string) => {
        setError('')
        setMessage('')

        setValues(prev => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setMessage('')

        const email = values.email.trim()

        if (!email || !values.password) {
            setError('Please enter your email and password.')
            return
        }

        setIsSubmitting(true)

        try {
            const { error: loginError } =
                await supabase.auth.signInWithPassword({
                    email,
                    password: values.password,
                })

            if (loginError) {
                setError('Invalid email or password. Please try again.')
                return
            }

            navigate('/dashboard', { replace: true })
        } catch {
            setError('Unable to connect to the server. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleForgotPassword = async () => {
        setError('')
        setMessage('')

        const email = values.email.trim()

        if (!email) {
            setError('Please enter your email address first.')
            return
        }

        setIsRecovering(true)

        try {
            const { error: recoveryError } =
                await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/reset-password`,
                })

            if (recoveryError) {
                setError(recoveryError.message)
                return
            }

            setMessage(
                'If your account is eligible, a password recovery email will be sent. Please check your inbox and spam folder.'
            )
        } catch {
            setError('Unable to send the recovery request. Please try again.')
        } finally {
            setIsRecovering(false)
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <Box
                w="100%"
                maxW="26rem"
                bg="bg.panel"
                borderWidth="1px"
                borderRadius="sm"
                p={{ base: '1.25rem', md: '2rem' }}
                boxShadow="sm"
            >
                <Stack gap="1.25rem">
                    <Stack gap="0.25rem">
                        <Heading
                            fontSize={{ base: '1.375rem', md: '1.5rem' }}
                            fontWeight="600"
                            lineHeight="1.3"
                        >
                            Sign in
                        </Heading>

                        <Text fontSize="0.875rem" color="fg.muted">
                            Employee Management System
                        </Text>
                    </Stack>

                    <Stack gap="1rem">
                        {LOGIN_FIELDS.map(field => {
                            const isPassword = field.name === 'password'

                            return (
                                <Field.Root key={field.name} required>
                                    <Field.Label
                                        fontSize="0.875rem"
                                        fontWeight="500"
                                    >
                                        {field.label}
                                    </Field.Label>

                                    <Box position="relative" w="100%">
                                        <Input
                                            type={
                                                isPassword && showPassword
                                                    ? 'text'
                                                    : field.type
                                            }
                                            value={values[field.name]}
                                            onChange={e =>
                                                handleChange(
                                                    field.name,
                                                    e.target.value
                                                )
                                            }
                                            placeholder={field.placeholder}
                                            autoComplete={field.autoComplete}
                                            h="2.75rem"
                                            fontSize="0.9375rem"
                                            pr={isPassword ? '2.75rem' : '0.875rem'}
                                            disabled={isSubmitting || isRecovering}
                                        />

                                        {isPassword && (
                                            <IconButton
                                                type="button"
                                                aria-label={
                                                    showPassword
                                                        ? 'Hide password'
                                                        : 'Show password'
                                                }
                                                variant="ghost"
                                                size="sm"
                                                position="absolute"
                                                right="0.25rem"
                                                top="50%"
                                                transform="translateY(-50%)"
                                                onClick={() =>
                                                    setShowPassword(prev => !prev)
                                                }
                                            >
                                                {showPassword ? (
                                                    <LuEyeOff />
                                                ) : (
                                                    <LuEye />
                                                )}
                                            </IconButton>
                                        )}
                                    </Box>

                                    {isPassword && (
                                        <Box w="100%" textAlign="right">
                                            <Link
                                                color="blue.500"
                                                fontSize="0.8125rem"
                                                fontWeight="500"
                                                onClick={handleForgotPassword}
                                                pointerEvents={
                                                    isRecovering || isSubmitting
                                                        ? 'none'
                                                        : 'auto'
                                                }
                                            >
                                                {isRecovering
                                                    ? 'Sending request...'
                                                    : 'Forgot Password?'}
                                            </Link>
                                        </Box>
                                    )}
                                </Field.Root>
                            )
                        })}
                    </Stack>

                    {error && (
                        <Text fontSize="0.8125rem" color="fg.error">
                            {error}
                        </Text>
                    )}

                    {message && (
                        <Text fontSize="0.8125rem" color="green.600">
                            {message}
                        </Text>
                    )}

                    <Button
                        type="submit"
                        w="100%"
                        h="2.75rem"
                        fontSize="0.9375rem"
                        fontWeight="500"
                        loading={isSubmitting}
                        disabled={isSubmitting || isRecovering}
                    >
                        Sign in
                    </Button>
                </Stack>
            </Box>
        </form>
    )
}

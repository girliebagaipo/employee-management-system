
import { useEffect, useState, type FormEvent } from 'react'
import {
    Box,
    Button,
    Field,
    Heading,
    Input,
    Stack,
    Text,
} from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export default function ResetPassword() {
    const navigate = useNavigate()

    const [checkingSession, setCheckingSession] = useState(true)
    const [hasSession, setHasSession] = useState(false)
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        let active = true

        const checkSession = async () => {
            const { data, error } = await supabase.auth.getSession()

            if (!active) return

            setHasSession(!error && !!data.session)
            setCheckingSession(false)
        }

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!active) return

            setHasSession(!!session)
            setCheckingSession(false)
        })

        void checkSession()

        return () => {
            active = false
            subscription.unsubscribe()
        }
    }, [])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')
        setSuccess('')

        if (password.length < 8) {
            setError('Password must contain at least 8 characters.')
            return
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        setSaving(true)

        try {
            const { error: updateError } = await supabase.auth.updateUser({
                password,
            })

            if (updateError) {
                setError(updateError.message)
                return
            }

            setSuccess('Your password has been updated successfully.')

            await supabase.auth.signOut()

            navigate('/login', { replace: true })
        } catch {
            setError('Unable to update your password. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    if (checkingSession) {
        return (
            <Box minH="100vh" display="flex" alignItems="center" justifyContent="center">
                <Text>Verifying password recovery session...</Text>
            </Box>
        )
    }

    if (!hasSession) {
        return (
            <Box
                minH="100vh"
                display="flex"
                alignItems="center"
                justifyContent="center"
                p={4}
            >
                <Stack
                    w="100%"
                    maxW="26rem"
                    bg="bg.panel"
                    borderWidth="1px"
                    borderRadius="sm"
                    p={8}
                    gap={4}
                >
                    <Heading fontSize="1.5rem">Recovery link invalid</Heading>
                    <Text color="fg.muted" fontSize="sm">
                        Your recovery link may have expired or already been used.
                        Please request a new password recovery email.
                    </Text>
                    <Button onClick={() => navigate('/login')}>
                        Back to Sign in
                    </Button>
                </Stack>
            </Box>
        )
    }

    return (
        <Box
            minH="100vh"
            display="flex"
            alignItems="center"
            justifyContent="center"
            p={4}
        >
            <Box
                w="100%"
                maxW="26rem"
                bg="bg.panel"
                borderWidth="1px"
                borderRadius="sm"
                p={{ base: 5, md: 8 }}
                boxShadow="sm"
            >
                <form onSubmit={handleSubmit}>
                    <Stack gap={5}>
                        <Stack gap={1}>
                            <Heading fontSize="1.5rem">
                                Reset Password
                            </Heading>
                            <Text color="fg.muted" fontSize="sm">
                                Enter your new password below.
                            </Text>
                        </Stack>

                        <Field.Root required>
                            <Field.Label>New Password</Field.Label>
                            <Input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                minLength={8}
                                disabled={saving}
                            />
                        </Field.Root>

                        <Field.Root required>
                            <Field.Label>Confirm New Password</Field.Label>
                            <Input
                                type="password"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                minLength={8}
                                disabled={saving}
                            />
                        </Field.Root>

                        {error && (
                            <Text color="fg.error" fontSize="sm">
                                {error}
                            </Text>
                        )}

                        {success && (
                            <Text color="green.600" fontSize="sm">
                                {success}
                            </Text>
                        )}

                        <Button
                            type="submit"
                            w="100%"
                            loading={saving}
                            disabled={saving}
                        >
                            Update Password
                        </Button>
                    </Stack>
                </form>
            </Box>
        </Box>
    )
}

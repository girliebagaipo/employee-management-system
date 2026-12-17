
import { useEffect, useRef, useState } from 'react'
import { Box, Flex, Spinner, Text, VStack } from '@chakra-ui/react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Header from '@/components/Layout/Header'
import { supabase } from '@/lib/supabase'

export default function ProtectedLayout() {
    const location = useLocation()
    const requestId = useRef(0)

    const [loading, setLoading] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isAdmin, setIsAdmin] = useState(false)
    const [accessError, setAccessError] = useState('')

    useEffect(() => {
        let active = true

        const checkUserAccess = async (userId: string) => {
            const currentRequest = ++requestId.current

            setLoading(true)
            setAccessError('')
            setIsAuthenticated(true)
            setIsAdmin(false)

            try {
                const { data, error } = await supabase
                    .from('ems-users')
                    .select('is_admin')
                    .eq('id', userId)
                    .maybeSingle()

                if (!active || currentRequest !== requestId.current) return

                if (error) {
                    console.error('Permission verification failed:', error)
                    setAccessError(
                        'Unable to verify your account permissions. Please refresh the page.'
                    )
                    setLoading(false)
                    return
                }

                if (!data) {
                    setAccessError(
                        'Your account profile was not found. Please contact the system administrator.'
                    )
                    setLoading(false)
                    return
                }

                setIsAdmin(data.is_admin === true)
                setLoading(false)
            } catch (error) {
                if (!active || currentRequest !== requestId.current) return

                console.error('Access verification error:', error)
                setAccessError('Unable to verify your account permissions.')
                setLoading(false)
            }
        }

        const handleSession = (userId?: string) => {
            if (!userId) {
                ++requestId.current
                setIsAuthenticated(false)
                setIsAdmin(false)
                setAccessError('')
                setLoading(false)
                return
            }

            void checkUserAccess(userId)
        }

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            handleSession(session?.user?.id)
        })

        const initializeSession = async () => {
            const { data, error } = await supabase.auth.getSession()

            if (!active) return

            if (error) {
                setAccessError('Unable to verify your login session.')
                setLoading(false)
                return
            }

            handleSession(data.session?.user?.id)
        }

        void initializeSession()

        return () => {
            active = false
            ++requestId.current
            subscription.unsubscribe()
        }
    }, [])

    if (loading) {
        return (
            <Flex minH="100vh" align="center" justify="center">
                <VStack gap={3}>
                    <Spinner size="xl" />
                    <Text>Verifying your account...</Text>
                </VStack>
            </Flex>
        )
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        )
    }

    if (accessError) {
        return (
            <Flex minH="100vh" align="center" justify="center" p={6}>
                <VStack gap={3}>
                    <Text fontWeight="bold" color="red.500">
                        Account Verification Failed
                    </Text>
                    <Text textAlign="center">{accessError}</Text>
                </VStack>
            </Flex>
        )
    }

    // Admin-only routes
    const adminOnlyRoutes = ['/users', '/risk-assessment']

    const requiresAdmin = adminOnlyRoutes.some((path) =>
        location.pathname.startsWith(path)
    )

    if (requiresAdmin && !isAdmin) {
        return <Navigate to="/dashboard" replace />
    }

    return (
        <Flex direction="column" minH="100vh" w="100%">
            <Header />
            <Box as="main" flex="1" w="100%" p={{ base: 4, md: 6 }}>
                <Outlet />
            </Box>
        </Flex>
    )
}

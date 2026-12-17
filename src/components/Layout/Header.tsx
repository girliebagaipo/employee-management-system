
import { useEffect, useState } from 'react'
import { Box, Button, Flex, HStack } from '@chakra-ui/react'
import { BiLogOut } from 'react-icons/bi'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

const NAV_ITEMS = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Employees', path: '/employees' },
]

export default function Header() {
    const navigate = useNavigate()
    const { pathname } = useLocation()

    const [isAdmin, setIsAdmin] = useState(false)
    const [loggingOut, setLoggingOut] = useState(false)

    useEffect(() => {
        let active = true

        const checkRole = async () => {
            try {
                const { data: authData, error: authError } =
                    await supabase.auth.getUser()

                if (authError || !authData.user) {
                    if (active) setIsAdmin(false)
                    return
                }

                const { data: profile, error: profileError } =
                    await supabase
                        .from('ems-users')
                        .select('is_admin')
                        .eq('id', authData.user.id)
                        .maybeSingle()

                if (profileError) throw profileError

                if (active) {
                    setIsAdmin(profile?.is_admin === true)
                }
            } catch (error) {
                console.error('Header role check failed:', error)
                if (active) setIsAdmin(false)
            }
        }

        checkRole()

        return () => {
            active = false
        }
    }, [])

    const handleLogout = async () => {
        if (loggingOut) return

        setLoggingOut(true)

        const { error } = await supabase.auth.signOut()

        if (error) {
            console.error('Logout error:', error)
            setLoggingOut(false)
            return
        }

        navigate('/login', { replace: true })
    }

    const visibleItems = isAdmin
    ? [
          ...NAV_ITEMS,
          { label: 'Users', path: '/users' },
          { label: 'Risk Assessment', path: '/risk-assessment' },
      ]
    : NAV_ITEMS

    return (
        <Box
            as="header"
            w="100%"
            h="3rem"
            zIndex="1"
            boxShadow="sm"
            px={{ base: 3, md: 6 }}
        >
            <HStack justify="space-between" w="100%" h="100%">
                <Flex h="100%" align="center" gap={{ base: 2, md: 4 }}>
                    {visibleItems.map((item) => {
                        const isActive = pathname === item.path

                        return (
                            <Button
                                key={item.path}
                                size="xs"
                                variant="plain"
                                position="relative"
                                fontWeight={isActive ? '600' : '500'}
                                onClick={() => navigate(item.path)}
                                _after={{
                                    content: '""',
                                    position: 'absolute',
                                    left: 0,
                                    bottom: 0,
                                    w: '100%',
                                    h: '0.125rem',
                                    bg: 'currentColor',
                                    transform: isActive
                                        ? 'scaleX(1)'
                                        : 'scaleX(0)',
                                    transformOrigin: 'left',
                                    transition: 'transform 0.2s ease-in-out',
                                }}
                                _hover={{
                                    _after: { transform: 'scaleX(1)' },
                                }}
                            >
                                {item.label}
                            </Button>
                        )
                    })}
                </Flex>

                <Button
                    size="sm"
                    variant="subtle"
                    colorPalette="red"
                    onClick={handleLogout}
                    loading={loggingOut}
                    disabled={loggingOut}
                >
                    Log out <BiLogOut />
                </Button>
            </HStack>
        </Box>
    )
}


import { useEffect, useState } from 'react'
import {
    Box,
    Heading,
    SimpleGrid,
    Stack,
    Text,
} from '@chakra-ui/react'
import { supabase } from '@/lib/supabase'
import { useEmployees } from '@/hooks/useEmployees'

interface UserStatistics {
    admins: number
    regularUsers: number
}

export default function Dashboard() {
    const { employees } = useEmployees()

    const [isAdmin, setIsAdmin] = useState(false)
    const [checkingRole, setCheckingRole] = useState(true)
    const [userStats, setUserStats] = useState<UserStatistics>({
        admins: 0,
        regularUsers: 0,
    })
    const [statsError, setStatsError] = useState('')

    useEffect(() => {
        let active = true

        const loadDashboard = async () => {
            try {
                const { data: authData, error: authError } =
                    await supabase.auth.getUser()

                if (authError || !authData.user) {
                    throw new Error('Unable to verify your account.')
                }

                const { data: profile, error: profileError } =
                    await supabase
                        .from('ems-users')
                        .select('is_admin')
                        .eq('id', authData.user.id)
                        .maybeSingle()

                if (profileError) throw profileError

                const admin = profile?.is_admin === true

                if (!active) return

                setIsAdmin(admin)

                // Only administrators can view all user statistics.
                if (admin) {
                    const { data: users, error: usersError } =
                        await supabase
                            .from('ems-users')
                            .select('id, is_admin')

                    if (usersError) throw usersError

                    if (!active) return

                    setUserStats({
                        admins: users.filter(
                            (user) => user.is_admin === true
                        ).length,
                        regularUsers: users.filter(
                            (user) => user.is_admin === false
                        ).length,
                    })
                }
            } catch (error) {
                console.error('Dashboard loading error:', error)

                if (active) {
                    setStatsError(
                        'Some dashboard statistics could not be loaded.'
                    )
                }
            } finally {
                if (active) setCheckingRole(false)
            }
        }

        loadDashboard()

        return () => {
            active = false
        }
    }, [])

    const statistics = [
        {
            label: 'Total Employees',
            value: employees.length,
            description: 'Employee records',
        },
        ...(isAdmin
            ? [
                  {
                      label: 'Total Administrators',
                      value: userStats.admins,
                      description: 'Administrator accounts',
                  },
                  {
                      label: 'Total Regular Users',
                      value: userStats.regularUsers,
                      description: 'Regular user accounts',
                  },
              ]
            : []),
    ]

    return (
        <Stack w='100%' gap='1.5rem'>
            <Box>
                <Heading
                    fontSize={{ base: '1.25rem', md: '1.5rem' }}
                    fontWeight='600'
                >
                    Dashboard
                </Heading>

                <Text color='fg.muted' fontSize='sm' mt='1'>
                    Welcome to the Employee Management System.
                </Text>
            </Box>

            <Box>
                <Heading fontSize='md' mb='1rem' fontWeight='600'>
                    Overview
                </Heading>

                <SimpleGrid
                    columns={{ base: 1, sm: 2, lg: 3 }}
                    gap='1rem'
                >
                    {statistics.map((stat) => (
                        <Box
                            key={stat.label}
                            borderWidth='1px'
                            borderRadius='md'
                            bg='bg.panel'
                            p='1.25rem'
                        >
                            <Text color='fg.muted' fontSize='sm'>
                                {stat.label}
                            </Text>

                            <Text
                                fontSize='2rem'
                                fontWeight='700'
                                mt='2'
                                lineHeight='1.2'
                            >
                                {stat.value}
                            </Text>

                            <Text
                                color='fg.muted'
                                fontSize='xs'
                                mt='2'
                            >
                                {stat.description}
                            </Text>
                        </Box>
                    ))}
                </SimpleGrid>
            </Box>

            {statsError && (
                <Text color='red.500' fontSize='sm'>
                    {statsError}
                </Text>
            )}

            {checkingRole && (
                <Text color='fg.muted' fontSize='sm'>
                    Loading account statistics...
                </Text>
            )}

            <Box>
                <Heading fontSize='md' mb='1rem' fontWeight='600'>
                    Employee Directory Preview
                </Heading>

                <Box
                    borderWidth='1px'
                    borderRadius='md'
                    bg='bg.panel'
                    overflow='hidden'
                >
                    {employees.length === 0 ? (
                        <Text
                            color='fg.muted'
                            fontSize='sm'
                            textAlign='center'
                            py='2rem'
                        >
                            No employee records available.
                        </Text>
                    ) : (
                        <Stack gap='0'>
                            {employees.slice(0, 5).map((employee, index) => (
                                <Box
                                    key={employee.id}
                                    p='3'
                                    borderBottomWidth={
                                        index < Math.min(employees.length, 5) - 1
                                            ? '1px'
                                            : '0'
                                    }
                                >
                                    <Text fontWeight='500' fontSize='sm'>
                                        {[
                                            employee.f_name,
                                            employee.m_name,
                                            employee.l_name,
                                            employee.ext_name,
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                    </Text>
                                </Box>
                            ))}
                        </Stack>
                    )}
                </Box>

                {employees.length > 5 && (
                    <Text color='fg.muted' fontSize='xs' mt='2'>
                        Showing 5 of {employees.length} employees.
                    </Text>
                )}
            </Box>
        </Stack>
    )
}

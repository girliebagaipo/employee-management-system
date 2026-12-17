
import { useEffect, useState } from 'react'
import { Button, HStack, Heading, Stack, Text } from '@chakra-ui/react'
import { LuPlus } from 'react-icons/lu'
import EmployeeFormDialog from '@/components/dialogs/EmployeeFormDialog'
import EmployeeTable from '@/components/Employees/EmployeeTable'
import { useEmployees } from '@/hooks/useEmployees'
import type { Employee, EmployeeFormValues } from '@/types/employee'
import { supabase } from '@/lib/supabase'

export default function Employees() {
    const {
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
    } = useEmployees()

    const [dialogOpen, setDialogOpen] = useState(false)
    const [selected, setSelected] = useState<Employee | null>(null)
    const [isAdmin, setIsAdmin] = useState(false)
    const [checkingRole, setCheckingRole] = useState(true)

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

                const { data: profile, error: profileError } = await supabase
                    .from('ems-users')
                    .select('is_admin')
                    .eq('id', authData.user.id)
                    .maybeSingle()

                if (profileError) {
                    console.error('Failed to check user role:', profileError)
                    if (active) setIsAdmin(false)
                    return
                }

                if (active) {
                    setIsAdmin(profile?.is_admin === true)
                }
            } catch (error) {
                console.error('Role check failed:', error)
                if (active) setIsAdmin(false)
            } finally {
                if (active) setCheckingRole(false)
            }
        }

        checkRole()

        return () => {
            active = false
        }
    }, [])

    const handleAddClick = () => {
        if (!isAdmin) return
        setSelected(null)
        setDialogOpen(true)
    }

    const handleEditClick = (employee: Employee) => {
        if (!isAdmin) return
        setSelected(employee)
        setDialogOpen(true)
    }

    const handleSubmit = async (values: EmployeeFormValues) => {
        if (!isAdmin) return

        if (selected) {
            await updateEmployee(selected.id, values)
        } else {
            await addEmployee(values)
        }
    }

    const handleDelete = async (id: string) => {
        if (!isAdmin) return
        await deleteEmployee(id)
    }

    if (checkingRole) {
        return (
            <Text color='fg.muted' py='2rem' textAlign='center'>
                Checking user permissions...
            </Text>
        )
    }

    return (
        <Stack w='100%' gap='1.25rem'>
            <HStack
                justify='space-between'
                align='center'
                flexWrap='wrap'
                gap='0.75rem'
            >
                <Heading
                    fontSize={{ base: '1.25rem', md: '1.5rem' }}
                    fontWeight='600'
                >
                    Employees
                </Heading>

                {isAdmin && (
                    <Button
                        size={{ base: 'xs', md: 'sm' }}
                        onClick={handleAddClick}
                    >
                        <LuPlus /> Add Employee
                    </Button>
                )}
            </HStack>

            <EmployeeTable
                employees={employees}
                isAdmin={isAdmin}
                onEdit={handleEditClick}
                onDelete={handleDelete}
            />

            {isAdmin && dialogOpen && (
                <EmployeeFormDialog
                    key={selected?.id ?? 'new'}
                    open={dialogOpen}
                    employee={selected}
                    onClose={() => setDialogOpen(false)}
                    onSubmit={handleSubmit}
                />
            )}
        </Stack>
    )
}


import { useCallback, useEffect, useState } from 'react'
import type { Employee, EmployeeFormValues } from '@/types/employee'
import { notifyTransaction } from '@/utils/notify'
import { supabase } from '@/lib/supabase'

interface EmployeesResponse {
    employees?: Partial<Employee>[]
    employee?: Employee
    message?: string
    error?: string
}

const sortByFirstName = (list: Employee[]) =>
    [...list].sort((a, b) => a.f_name.localeCompare(b.f_name))

export function useEmployees() {
    const [employees, setEmployees] = useState<Employee[]>([])
    const [loading, setLoading] = useState(true)

    const loadEmployees = useCallback(async () => {
        setLoading(true)

        const { data, error } = await supabase.functions.invoke<EmployeesResponse>(
            'employees-api',
            {
                body: { action: 'list' },
            }
        )

        if (error) {
            console.error('Failed to load employees:', error)
            notifyTransaction(false, 'Employees loaded', 'Failed to load employees')
            setLoading(false)
            return
        }

        if (data?.error) {
            console.error('Employees API error:', data.error)
            notifyTransaction(false, 'Employees loaded', data.error)
            setLoading(false)
            return
        }

        const list = (data?.employees ?? []).map((employee) => ({
            id: employee.id ?? '',
            f_name: employee.f_name ?? '',
            m_name: employee.m_name ?? '',
            l_name: employee.l_name ?? '',
            ext_name: employee.ext_name ?? '',
            email: employee.email ?? '',
            phone: employee.phone ?? '',
        }))

        setEmployees(sortByFirstName(list))
        setLoading(false)
    }, [])

    useEffect(() => {
        loadEmployees()
    }, [loadEmployees])

    const addEmployee = async (values: EmployeeFormValues) => {
        const { data, error } = await supabase.functions.invoke<EmployeesResponse>(
            'employees-api',
            {
                body: {
                    action: 'create',
                    employee: values,
                },
            }
        )

        const newEmployee = data?.employee

        if (error || data?.error || !newEmployee) {
            console.error('Failed to add employee:', error ?? data?.error)
            notifyTransaction(false, 'Employee added', data?.error ?? 'Failed to add employee')
            return
        }

        setEmployees((prev) => sortByFirstName([...prev, newEmployee]))
        notifyTransaction(true, 'Employee added', 'Failed to add employee')
    }

    const updateEmployee = async (id: string, values: EmployeeFormValues) => {
        const { data, error } = await supabase.functions.invoke<EmployeesResponse>(
            'employees-api',
            {
                body: {
                    action: 'update',
                    id,
                    employee: values,
                },
            }
        )

        const updatedEmployee = data?.employee

        if (error || data?.error || !updatedEmployee) {
            console.error('Failed to update employee:', error ?? data?.error)
            notifyTransaction(false, 'Employee updated', data?.error ?? 'Failed to update employee')
            return
        }

        setEmployees((prev) =>
            sortByFirstName(
                prev.map((employee) =>
                    employee.id === id ? updatedEmployee : employee
                )
            )
        )

        notifyTransaction(true, 'Employee updated', 'Failed to update employee')
    }

    const deleteEmployee = async (id: string) => {
        const { data, error } = await supabase.functions.invoke<EmployeesResponse>(
            'employees-api',
            {
                body: {
                    action: 'delete',
                    id,
                },
            }
        )

        if (error || data?.error) {
            console.error('Failed to delete employee:', error ?? data?.error)
            notifyTransaction(false, 'Employee deleted', data?.error ?? 'Failed to delete employee')
            return
        }

        setEmployees((prev) => prev.filter((employee) => employee.id !== id))
        notifyTransaction(true, 'Employee deleted', 'Failed to delete employee')
    }

    return {
        employees,
        loading,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        refreshEmployees: loadEmployees,
    }
}

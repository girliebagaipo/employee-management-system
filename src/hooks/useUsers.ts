
import { useCallback, useEffect, useState } from 'react'
import type { AppUser, UserFormValues } from '@/types/user'
import { notifyTransaction } from '@/utils/notify'
import { supabase } from '@/lib/supabase'

interface UsersResponse {
    users?: AppUser[]
    user?: AppUser
    message?: string
    error?: string
}

const sortByFullName = (list: AppUser[]) =>
    [...list].sort((a, b) => a.full_name.localeCompare(b.full_name))

export function useUsers() {
    const [users, setUsers] = useState<AppUser[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const loadUsers = useCallback(async () => {
        setLoading(true)
        setError('')

        const { data, error: apiError } =
            await supabase.functions.invoke<UsersResponse>('users-api', {
                body: { action: 'list' },
            })

        if (apiError || data?.error) {
            const message = data?.error ?? apiError?.message ?? 'Failed to load users.'
            console.error('Users API error:', apiError ?? message)
            setError(message)
            setUsers([])
            setLoading(false)
            return
        }

        setUsers(sortByFullName(data?.users ?? []))
        setLoading(false)
    }, [])

    useEffect(() => {
        void loadUsers()
    }, [loadUsers])

    const addUser = async (values: UserFormValues) => {
        const { data, error: apiError } =
            await supabase.functions.invoke<UsersResponse>('users-api', {
                body: {
                    action: 'invite',
                    full_name: values.full_name,
                    email: values.email,
                    is_admin: values.is_admin,
                },
            })

        if (apiError || data?.error || !data?.user) {
            const message = data?.error ?? apiError?.message ?? 'Failed to invite user.'
            console.error('Users API invitation error:', apiError ?? message)
            notifyTransaction(false, 'User invited', message)
            return
        }

        setUsers((prev) => sortByFullName([...prev, data.user!]))
        notifyTransaction(true, 'Invitation sent', 'Failed to invite user')
    }

    const deleteUser = async (user: AppUser): Promise<boolean> => {
        const { data, error: apiError } =
            await supabase.functions.invoke<UsersResponse>('users-api', {
                body: {
                    action: 'delete',
                    user_id: user.id,
                    email: user.email,
                },
            })

        if (apiError || data?.error) {
            const message =
                data?.error ?? apiError?.message ?? 'Failed to delete user.'

            console.error('Users API deletion error:', apiError ?? message)
            notifyTransaction(false, 'User deleted', message)
            return false
        }

        setUsers((prev) => prev.filter((u) => u.id !== user.id))
        notifyTransaction(true, 'User deleted', 'Failed to delete user')

        return true
    }

    return {
        users,
        loading,
        error,
        addUser,
        deleteUser,
        refreshUsers: loadUsers,
    }
}

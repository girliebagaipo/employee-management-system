
import { supabase } from '@/lib/supabase'

export interface SupabaseResult<T> {
    ok: boolean
    data: T | null
    error?: string
}

export async function supabaseRest<T>(
    path: string,
    init?: RequestInit
): Promise<SupabaseResult<T>> {
    try {
        const {
            data: { session },
            error: sessionError,
        } = await supabase.auth.getSession()

        if (sessionError) {
            return { ok: false, data: null, error: sessionError.message }
        }

        if (!session?.access_token) {
            return {
                ok: false,
                data: null,
                error: 'No authenticated session found. Please sign in again.',
            }
        }

        const url = import.meta.env.VITE_SUPABASE_URL
        const key = import.meta.env.VITE_SUPABASE_ANON_KEY

        const response = await fetch(`${url}/rest/v1/${path}`, {
            ...init,
            headers: {
                apikey: key,
                Authorization: `Bearer ${session.access_token}`,
                'Content-Type': 'application/json',
                ...init?.headers,
            },
        })

        const responseText = await response.text()

        if (!response.ok) {
            return {
                ok: false,
                data: null,
                error: responseText || `HTTP ${response.status}`,
            }
        }

        return {
            ok: true,
            data: responseText
                ? JSON.parse(responseText) as T
                : null,
        }
    } catch (error) {
        return {
            ok: false,
            data: null,
            error: error instanceof Error
                ? error.message
                : 'Unexpected request error.',
        }
    }
}

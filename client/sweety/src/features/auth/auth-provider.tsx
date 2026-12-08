import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'

import { ApiError } from '../../api/http.js'
import { authApi, authQueryKey } from './auth.api.js'
import { AuthContext } from './auth-context.js'
import type { LoginInput, RegisterInput } from './auth.types.js'

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient()
  const session = useQuery({
    queryKey: authQueryKey,
    queryFn: async () => {
      try {
        return await authApi.currentUser()
      } catch (error: unknown) {
        if (error instanceof ApiError && error.status === 401) {
          return null
        }
        throw error
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  const loginMutation = useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: (user) => queryClient.setQueryData(authQueryKey, user),
  })
  const registerMutation = useMutation({
    mutationFn: (input: RegisterInput) => authApi.register(input),
    onSuccess: (user) => queryClient.setQueryData(authQueryKey, user),
  })
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => queryClient.setQueryData(authQueryKey, null),
  })

  return (
    <AuthContext.Provider
      value={{
        user: session.data ?? null,
        isLoading: session.isPending,
        isSubmitting:
          loginMutation.isPending ||
          registerMutation.isPending ||
          logoutMutation.isPending,
        sessionError: session.isError,
        login: (input) => loginMutation.mutateAsync(input),
        register: (input) => registerMutation.mutateAsync(input),
        logout: () => logoutMutation.mutateAsync(),
        refreshSession: async () => {
          await session.refetch()
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

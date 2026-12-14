import { request } from './client'
import type { AuthResponse, MeUser, Single } from './types'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  city?: string | null
  bio?: string | null
}

export interface UpdateProfileInput {
  name?: string
  email?: string
  city?: string | null
  bio?: string | null
}

export const authApi = {
  register(input: RegisterInput): Promise<AuthResponse> {
    return request('/auth/register', { method: 'POST', body: input })
  },

  login(input: LoginInput): Promise<AuthResponse> {
    return request('/auth/login', { method: 'POST', body: input })
  },

  logout(): Promise<{ message: string }> {
    return request('/auth/logout', { method: 'POST' })
  },

  async me(): Promise<MeUser> {
    return (await request<Single<MeUser>>('/me')).data
  },

  async updateProfile(input: UpdateProfileInput): Promise<MeUser> {
    return (await request<Single<MeUser>>('/me', { method: 'PATCH', body: input })).data
  },
}

import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth/auth-form'

export const metadata: Metadata = { title: 'Sign in · DayQuest' }

export default function LoginPage() {
  return <AuthForm />
}

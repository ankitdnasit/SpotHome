export { UserRole, UserProfile } from '../../../shared/types'

export interface OtpState {
  verificationId?: string
  confirmResult?: string
  loading: boolean
  error?: string
}

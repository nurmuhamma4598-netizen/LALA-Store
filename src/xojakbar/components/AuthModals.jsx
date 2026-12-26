import { useAuth } from '../context/useAuth.js'
import { LoginModal } from './LoginModal.jsx'
import { RegisterModal } from './RegisterModal.jsx'
import { ProfileModal } from './ProfileModal.jsx'
import { SubscriptionsModal } from './SubscriptionsModal.jsx'
import { XoToastContainer } from './SharedUI.jsx'

export function AuthModals() {
  const { activeModal, closeModal, toasts, dismissToast } = useAuth()

  return (
    <>
      <LoginModal open={activeModal === 'login'} onClose={closeModal} />
      <RegisterModal open={activeModal === 'register'} onClose={closeModal} />
      <ProfileModal
        open={activeModal === 'profile' || activeModal === 'password'}
        initialTab={activeModal === 'password' ? 'password' : 'profile'}
        onClose={closeModal}
      />
      <SubscriptionsModal open={activeModal === 'subscriptions'} onClose={closeModal} />
      <XoToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}

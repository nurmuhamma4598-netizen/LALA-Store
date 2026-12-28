import { FiHeart, FiPackage, FiZap } from 'react-icons/fi'
import { useAuth } from '../context/useAuth.js'

const BENEFITS = [
  {
    icon: FiHeart,
    title: 'Избранное под рукой',
    text: 'Сохраняйте понравившиеся вещи, чтобы не потерять и сравнить позже.',
  },
  {
    icon: FiPackage,
    title: 'История заказов',
    text: 'Отслеживайте статус доставки и повторяйте прошлые заказы в один клик.',
  },
  {
    icon: FiZap,
    title: 'Быстрое оформление',
    text: 'Адрес и контакты подставляются автоматически — заказ за 30 секунд.',
  },
]

export function LandingRegisterBlock() {
  const { user, openRegister, openLogin } = useAuth()

  // Hidden for signed-in users per project specification
  if (user) return null

  return (
    <section
      id="register-offer"
      className="xo-scope mx-auto my-8 max-w-6xl px-4 sm:px-6"
      aria-labelledby="xo-landing-reg-title"
    >
      <div className="overflow-hidden rounded-3xl border border-[#f5e7b8] bg-[#fffdf5] p-6 shadow-sm sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-full bg-[#f7d05e]/25 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#7c5800]">
              Личный кабинет Lala Store
            </span>
            <h2
              id="xo-landing-reg-title"
              className="xo-heading mt-4 text-2xl sm:text-3xl lg:text-4xl"
            >
              Зарегистрируйтесь и покупайте ещё удобнее
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#33394F]/75 sm:text-base">
              Регистрация занимает меньше минуты — сохраняйте любимые модели малыша,
              управляйте заказами и получайте уведомления об акциях первыми.
            </p>

            <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={openRegister}
                className="xo-btn-primary w-full sm:w-auto sm:min-w-[240px]"
              >
                Зарегистрироваться
              </button>
              <button type="button" onClick={openLogin} className="xo-link">
                Уже есть аккаунт? Войти
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-[#f3ead0] bg-white p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7d05e]/25 text-[#33394F]">
                  <Icon size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#33394F]">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#33394F]/65">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

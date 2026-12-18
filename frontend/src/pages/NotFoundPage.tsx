import { ArrowLeft } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { Logo } from '@/components/shared/Logo'

export default function NotFoundPage() {
  return (
    <div className="bg-hero relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="grid-bg grid-fade absolute inset-0" />
      <div className="relative">
        <Logo className="mb-10" />
        <p className="text-gradient text-[clamp(88px,16vw,160px)] leading-none font-semibold tracking-[-0.06em]">404</p>
        <h1 className="mt-4 text-[24px] font-semibold tracking-[-0.02em]">Страница не найдена</h1>
        <p className="mx-auto mt-2 max-w-sm text-[15px] text-muted">Возможно, ссылка устарела или страница была перемещена.</p>
        <ButtonLink to="/" className="mt-8" icon={<ArrowLeft className="size-4" />}>
          На главную
        </ButtonLink>
      </div>
    </div>
  )
}

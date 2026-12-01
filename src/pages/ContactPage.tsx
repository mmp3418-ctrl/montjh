import {
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ChangeEvent, type FC, type FormEvent } from 'react'
import EmptyState from '../components/EmptyState'
import SectionHeading from '../components/SectionHeading'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { channelHref, type ContactChannel } from '../lib/contacts'
import { supabase } from '../lib/supabase'
import type { ContactFormData, ContactFormErrors } from '../types'
import { contactTypeLabel, firstCleanText } from '../utils/displayText'
import { pickLocale } from '../utils/locale'
import { toMapEmbedUrl } from '../utils/siteSettings'
import { hasFormErrors, validateContactForm } from '../utils/validation'

const initialValues: ContactFormData = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
}

function channelIcon(type: string): LucideIcon {
  const key = type.toLowerCase()
  if (key === 'email') return Mail
  if (key === 'whatsapp') return MessageCircle
  if (key === 'map' || key === 'address' || key === 'location') return MapPin
  return Phone
}

const ContactPage: FC = () => {
  const { t, language } = useLanguage()
  const { contacts } = useSite()
  const [values, setValues] = useState<ContactFormData>(initialValues)
  const [errors, setErrors] = useState<ContactFormErrors>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')

  const mapChannel = contacts.find((c) => {
    const type = c.type.toLowerCase()
    return type === 'map' || type === 'address' || type === 'location'
  })
  const mapExternal = mapChannel?.value?.trim() || ''
  const mapEmbed = toMapEmbedUrl(
    /^https?:\/\//i.test(mapExternal)
      ? mapExternal
      : mapExternal
        ? `https://maps.google.com/?q=${encodeURIComponent(mapExternal)}`
        : null,
  )

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    const { name, value } = event.target
    const field = name as keyof ContactFormData
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    if (status === 'success' || status === 'error') setStatus('idle')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const nextErrors = validateContactForm(values, t.contact.errors)
    if (hasFormErrors(nextErrors)) {
      setErrors(nextErrors)
      setStatus('error')
      return
    }

    setStatus('submitting')
    setErrors({})

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || null,
      subject: values.subject.trim() || null,
      message: values.message.trim(),
    }

    // Exact schema insert; fall back to legacy full_name if needed
    let { error } = await supabase.from('contact_messages').insert(payload)
    if (error && /column|PGRST204|schema cache/i.test(error.message)) {
      const legacy = await supabase.from('contact_messages').insert({
        full_name: payload.name,
        email: payload.email,
        phone: payload.phone,
        message: payload.message,
        subject: payload.subject,
      })
      error = legacy.error
    }

    if (error) {
      setStatus('error')
      return
    }

    setValues(initialValues)
    setStatus('success')
  }

  const fieldClass =
    'w-full min-h-12 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-[border-color,box-shadow,background-color] duration-[var(--motion-duration)] ease-[var(--motion-smooth)] placeholder:text-[var(--text-muted)] focus:border-[var(--glass-border-hover)] focus:ring-2 focus:ring-sky/35'

  const renderChannel = (channel: ContactChannel) => {
    const label =
      firstCleanText(pickLocale(language, channel.label_ar, channel.label_en)) ||
      contactTypeLabel(channel.type, language)
    const href = channelHref(channel)
    const Icon = channelIcon(channel.type)
    const value = channel.value.trim()

    return (
      <li key={channel.id} className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="card-icon icon-chip relative z-[1] mb-4 inline-flex rounded-2xl p-3">
          <Icon size={18} />
        </div>
        <p className="relative z-[1] text-xs font-semibold tracking-wide text-[var(--text-muted)]">
          {label}
        </p>
        {href ? (
          <a
            href={href}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noreferrer' : undefined}
            className="relative z-[1] mt-2 inline-block break-all text-sm font-semibold text-[var(--text-primary)] transition hover:text-sky"
            dir="ltr"
          >
            {value}
          </a>
        ) : (
          <p className="relative z-[1] mt-2 text-sm font-semibold text-[var(--text-primary)]" dir="ltr">
            {value}
          </p>
        )}
      </li>
    )
  }

  return (
    <section className="section-pad relative overflow-hidden pt-28 sm:pt-32">
      <div className="pointer-events-none absolute start-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-sky/12 blur-3xl" />

      <div className="container-site relative">
        <SectionHeading eyebrow={t.contact.eyebrow} title={t.contact.title} />

        {contacts.length === 0 ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noItems} />
          </div>
        ) : (
          <ul className="cards-grid mt-10 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
            {contacts.map(renderChannel)}
          </ul>
        )}

        {mapEmbed && mapExternal ? (
          <div className="overview-card glass mt-8 overflow-hidden rounded-2xl border border-[var(--glass-border)]">
            <div className="flex flex-col gap-3 border-b border-[var(--glass-border)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-5">
              <h3 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                {t.contact.mapTitle}
              </h3>
              <a
                href={
                  /^https?:\/\//i.test(mapExternal)
                    ? mapExternal
                    : `https://maps.google.com/?q=${encodeURIComponent(mapExternal)}`
                }
                target="_blank"
                rel="noreferrer"
                className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold"
              >
                {t.contact.openMaps}
                <ExternalLink size={14} />
              </a>
            </div>
            <div className="relative aspect-[16/11] w-full bg-[var(--bg-deep)] sm:aspect-[16/9]">
              <iframe
                title={t.contact.mapTitle}
                src={mapEmbed}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        ) : null}

        <form
          onSubmit={(event) => {
            void handleSubmit(event)
          }}
          noValidate
          className="overview-card glass mx-auto mt-8 w-full max-w-4xl rounded-2xl border border-[var(--glass-border)] p-5 sm:p-7 md:p-8"
        >
          <h3 className="mb-5 text-lg font-bold text-[var(--text-primary)] sm:text-xl">
            {t.contact.formTitle}
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm text-[var(--text-secondary)]">
                {t.contact.formName}
              </label>
              <input
                id="name"
                name="name"
                value={values.name}
                onChange={handleChange}
                className={fieldClass}
                autoComplete="name"
              />
              {errors.name ? <p className="mt-1.5 text-xs text-red-500">{errors.name}</p> : null}
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm text-[var(--text-secondary)]">
                {t.contact.formEmail}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                className={fieldClass}
                dir="ltr"
                autoComplete="email"
              />
              {errors.email ? <p className="mt-1.5 text-xs text-red-500">{errors.email}</p> : null}
            </div>

            <div>
              <label htmlFor="phone" className="mb-2 block text-sm text-[var(--text-secondary)]">
                {t.contact.formPhone}
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={values.phone}
                onChange={handleChange}
                className={fieldClass}
                dir="ltr"
                autoComplete="tel"
              />
            </div>

            <div>
              <label htmlFor="subject" className="mb-2 block text-sm text-[var(--text-secondary)]">
                {t.contact.formSubject}
              </label>
              <input
                id="subject"
                name="subject"
                value={values.subject}
                onChange={handleChange}
                className={fieldClass}
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="message" className="mb-2 block text-sm text-[var(--text-secondary)]">
              {t.contact.formMessage}
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              value={values.message}
              onChange={handleChange}
              className={`${fieldClass} resize-y`}
            />
            {errors.message ? (
              <p className="mt-1.5 text-xs text-red-500">{errors.message}</p>
            ) : null}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="btn-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold disabled:opacity-70"
            >
              <Send size={16} />
              {status === 'submitting' ? t.contact.formSubmitting : t.contact.formSubmit}
            </button>
            {status === 'success' ? (
              <p className="text-sm font-medium text-sky" role="status">
                {t.contact.formSuccess}
              </p>
            ) : null}
            {status === 'error' ? (
              <p className="text-sm font-medium text-red-500" role="alert">
                {t.contact.formError}
              </p>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  )
}

export default ContactPage

import { PUBLIC_FORM_SUCCESS_EVENT } from './form-success'

export function trackFranchiseGoals(form: HTMLFormElement, send: (goal: string) => void, signal: AbortSignal) {
  send('franchise_view')
  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a') : null
    if (link?.matches('[data-presentation]')) send('franchise_presentation_click')
    else if (link?.matches('[data-format]')) send('franchise_format_click')
    else if (link?.matches('[href^="tel:"]')) send('franchise_phone_click')
    else if (link?.matches('[href^="mailto:"]')) send('franchise_email_click')
  }, { signal })
  form.addEventListener('input', () => send('franchise_form_start'), { once: true, signal })
  document.addEventListener(PUBLIC_FORM_SUCCESS_EVENT, event => {
    if (event instanceof CustomEvent && event.detail?.form === form) send('franchise_form_success')
  }, { signal })
}

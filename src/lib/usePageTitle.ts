import { useEffect } from 'react'

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Decision Log` : 'Decision Log — Every important decision has a story'
  }, [title])
}

import { useCallback, useEffect, useState } from 'react'
import { api } from './client'

// path o'zgarsa ma'lumot qaytadan olinadi. path = null bo'lsa so'rov ketmaydi.
export function useFetch(path) {
  const [state, setState] = useState({ path: null, data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    api
      .get(path, controller.signal)
      .then((data) => setState({ path, data, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ path, data: null, error })
      })
    return () => controller.abort()
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const retry = useCallback(() => {
    setState({ path: null, data: null, error: null })
    reload()
  }, [reload])

  const fresh = state.path === path
  return {
    data: fresh ? state.data : null,
    error: fresh ? state.error : null,
    loading: Boolean(path) && !fresh,
    reload, // eski ma'lumot turadi, orqada yangilanadi
    retry, // Loader ko'rinadi va qaytadan uriniladi
  }
}

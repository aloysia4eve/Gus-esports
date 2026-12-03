import React from 'react'
import { createRoot } from 'react-dom/client'
import { supabase } from './supabase.js'
import './style.css'

function App() {
  const iframeRef = React.useRef(null)

  const latestAuthRef = React.useRef({
    event: 'INITIAL_SESSION',
    session: null,
    received: false
  })

  function sendSession(eventName, session) {
    latestAuthRef.current = {
      event: eventName,
      session,
      received: true
    }

    iframeRef.current?.contentWindow?.postMessage({
      type: 'GUS_AUTH_SESSION',
      event: eventName,
      authenticated: !!session?.user,
      user: session?.user
        ? {
            id: session.user.id,
            email: session.user.email,
            name: session.user.user_metadata?.full_name
          }
        : null
    }, window.location.origin)
  }

  React.useEffect(() => {
    const { data: authListener } =
      supabase.auth.onAuthStateChange((event, session) => {
        sendSession(event, session)
      })

    async function receiveMessage(event) {
      if (event.origin !== window.location.origin) return
      if (event.source !== iframeRef.current?.contentWindow) return

      const data = event.data
      if (!data || data.type !== 'GUS_AUTH') return

      const redirectUrl =
        window.location.origin + import.meta.env.BASE_URL

      try {
        let result

        switch (data.action) {
          case 'signup':
            result = await supabase.auth.signUp({
              email: data.email,
              password: data.password,
              options: {
                data: { full_name: data.name },
                emailRedirectTo: redirectUrl
              }
            })
            break

          case 'login':
            result = await supabase.auth.signInWithPassword({
              email: data.email,
              password: data.password
            })
            break

          case 'send_reset':
            result = await supabase.auth.resetPasswordForEmail(
              data.email,
              { redirectTo: redirectUrl }
            )
            break

          case 'update_password':
            result = await supabase.auth.updateUser({
              password: data.password
            })
            break

          case 'logout':
            result = await supabase.auth.signOut()
            break

          default:
            throw new Error('Unknown authentication action')
        }

        if (result?.error) throw result.error

        iframeRef.current?.contentWindow?.postMessage({
          type: 'GUS_AUTH_RESULT',
          requestId: data.requestId,
          success: true,
          user: result?.data?.user || null,
          message: 'Success'
        }, window.location.origin)

      } catch (error) {
        iframeRef.current?.contentWindow?.postMessage({
          type: 'GUS_AUTH_RESULT',
          requestId: data.requestId,
          success: false,
          message: error.message
        }, window.location.origin)
      }
    }

    window.addEventListener('message', receiveMessage)

    return () => {
      window.removeEventListener('message', receiveMessage)
      authListener.subscription.unsubscribe()
    }
  }, [])

  async function handleIframeLoad() {
    const { data, error } = await supabase.auth.getSession()

    if (error) {
      console.error('Session error:', error.message)
      return
    }

    const latest = latestAuthRef.current
    const session = latest.received
      ? latest.session
      : data.session

    const eventName = latest.received
      ? latest.event
      : 'INITIAL_SESSION'

    iframeRef.current?.contentWindow?.postMessage({
      type: 'GUS_AUTH_SESSION',
      event: eventName,
      authenticated: !!session?.user,
      user: session?.user
        ? {
            id: session.user.id,
            email: session.user.email,
            name: session.user.user_metadata?.full_name
          }
        : null
    }, window.location.origin)
  }

  return (
    <iframe
      ref={iframeRef}
      onLoad={handleIframeLoad}
      src={`${import.meta.env.BASE_URL}gus-app.html`}
      title="GUS ESPORTS"
      style={{
        width: '100%',
        height: '100vh',
        border: 'none',
        display: 'block'
      }}
    />
  )
}

createRoot(document.getElementById('root')).render(<App />)

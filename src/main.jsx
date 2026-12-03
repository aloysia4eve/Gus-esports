
import React from 'react'
import { createRoot } from 'react-dom/client'
import { supabase } from './supabase.js'
import './style.css'

function App() {
  const iframeRef = React.useRef(null)

  React.useEffect(() => {
    function receiveMessage(event) {
      if (event.origin !== window.location.origin) return
      if (event.source !== iframeRef.current?.contentWindow) return

      const data = event.data
      if (!data || data.type !== 'GUS_AUTH') return

      async function handleAuth() {
        let result

        try {
          switch (data.action) {
            case 'signup':
              result = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                  data: { full_name: data.name }
                }
              })
              break

            case 'login':
              result = await supabase.auth.signInWithPassword({
                email: data.email,
                password: data.password
              })
              break

            case 'verify_signup':
              result = await supabase.auth.verifyOtp({
                email: data.email,
                token: data.token,
                type: 'signup'
              })
              break
              case 'verify_recovery':
  result = await supabase.auth.verifyOtp({
    email: data.email,
    token: data.token,
    type: 'recovery'
  })
  break

            case 'send_reset':
              result = await supabase.auth.resetPasswordForEmail(
                data.email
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

      handleAuth()
    }

    window.addEventListener('message', receiveMessage)
    return () => window.removeEventListener('message', receiveMessage)
  }, [])

  return (
    <iframe
      ref={iframeRef}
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


import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'

export const useWebSocket = (orderId) => {
  const [status, setStatus] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const wsRef = useRef(null)
  const { token } = useAuth()

  useEffect(() => {
    if (!token || !orderId) return

    const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8000'}/ws/orders/${orderId}?token=${token}`
    wsRef.current = new WebSocket(wsUrl)

    wsRef.current.onopen = () => {
      console.log('WebSocket connected')
      setIsConnected(true)
    }

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data)
      setStatus(data)
    }

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error)
    }

    wsRef.current.onclose = () => {
      console.log('WebSocket disconnected')
      setIsConnected(false)
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [token, orderId])

  return { status, isConnected }
}
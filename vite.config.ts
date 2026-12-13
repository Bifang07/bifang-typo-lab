import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function visionApiProxyPlugin(): Plugin {
  const attachProxy = (middlewares: Connect.Server) => {
    middlewares.use('/api/vision-proxy', async (req, res) => {
      if (req.method !== 'POST') {
        res.statusCode = 405
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: 'Method Not Allowed' }))
        return
      }

      try {
        const rawBody = await new Promise<string>((resolve, reject) => {
          const chunks: Uint8Array[] = []
          let totalLength = 0
          req.on('data', (chunk: unknown) => {
            const bytes =
              chunk instanceof Uint8Array
                ? chunk
                : new TextEncoder().encode(String(chunk ?? ''))
            chunks.push(bytes)
            totalLength += bytes.length
          })
          req.on('end', () => {
            const merged = new Uint8Array(totalLength)
            let offset = 0
            for (const c of chunks) {
              merged.set(c, offset)
              offset += c.length
            }
            resolve(new TextDecoder().decode(merged))
          })
          req.on('error', (err: unknown) => reject(err))
        })

        const parsed = JSON.parse(rawBody || '{}') as {
          endpoint?: string
          apiKey?: string
          payload?: unknown
        }

        const endpoint = typeof parsed.endpoint === 'string' ? parsed.endpoint.trim() : ''
        const apiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : ''
        if (!endpoint || (!endpoint.startsWith('http://') && !endpoint.startsWith('https://'))) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: '无效的视觉 API endpoint 地址' }))
          return
        }
        if (!apiKey) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: '缺少 API Key' }))
          return
        }

        const upstreamRes = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(parsed.payload ?? {}),
        })

        const upstreamText = await upstreamRes.text()
        res.statusCode = upstreamRes.status
        res.setHeader(
          'Content-Type',
          upstreamRes.headers.get('content-type') || 'application/json; charset=utf-8'
        )
        res.end(upstreamText)
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: `本地代理转发失败: ${message}` }))
      }
    })
  }

  return {
    name: 'vision-api-proxy',
    configureServer(server) {
      attachProxy(server.middlewares)
    },
    configurePreviewServer(server) {
      attachProxy(server.middlewares)
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), visionApiProxyPlugin()],
})

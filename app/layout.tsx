import type { Metadata } from 'next'
import './globals.css'
import { AppWrapper } from '../components/app-wrapper'
import { Providers } from '../components/providers'

export const metadata: Metadata = {
  title: 'ADK Builder',
  description: 'Agent Development Kit Builder - Build and manage AI agents, tools, and workflows',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <AppWrapper>{children}</AppWrapper>
        </Providers>
      </body>
    </html>
  )
}
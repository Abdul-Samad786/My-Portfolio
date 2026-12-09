import type { ReactNode } from 'react';
import { Code2, Github, Linkedin, Mail } from 'lucide-react';

/**
 * Header + footer for the static blog pages. Plain links only (no JS needed),
 * using the same colours and fonts as the portfolio.
 */
export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-base)' }}>
      <div className="noise-overlay" aria-hidden="true" />
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{ borderColor: 'var(--border-subtle)', background: 'rgba(6, 13, 22, 0.85)' }}
      >
        <nav className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4" aria-label="Main">
          <a href="/" className="flex items-center gap-2.5 min-w-0">
            <span
              className="p-1.5 rounded-lg border shrink-0"
              style={{ background: 'rgba(14, 165, 233, 0.08)', borderColor: 'var(--border-default)' }}
            >
              <Code2 size={18} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            </span>
            <span
              className="text-base font-bold tracking-tight truncate"
              style={{ color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif' }}
            >
              Abdul Samad Tariq
            </span>
          </a>
          <div className="flex items-center gap-1 sm:gap-2 text-sm font-medium shrink-0">
            <a href="/" className="px-3 py-2 rounded-lg text-slate-300 hover:text-teal transition-colors">
              Portfolio
            </a>
            <a href="/blog/" className="px-3 py-2 rounded-lg text-teal bg-teal/10 border border-teal/30">
              Blog
            </a>
          </div>
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t py-10" style={{ backgroundColor: 'var(--bg-void)', borderColor: 'var(--border-subtle)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} Abdul Samad Tariq
          </p>
          <div className="flex gap-3">
            {[
              { Icon: Linkedin, href: 'https://www.linkedin.com/in/abdul-samad-tariq-266b5631b/', label: 'LinkedIn' },
              { Icon: Github, href: 'https://github.com/Abdul-Samad786', label: 'GitHub' },
              { Icon: Mail, href: 'mailto:abdulcode138@gmail.com', label: 'Email' },
            ].map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-teal transition-colors"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
              >
                <Icon size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { BigIcon } from './Icons';

const QUICK_LINKS = [
  { path: '/', label: 'Home', icon: 'Home' },
  { path: '/surveys', label: 'Surveys', icon: 'Clipboard' },
  { path: '/contests', label: 'Contests', icon: 'Trophy' },
  { path: '/faq', label: 'FAQ', icon: 'Question' },
];

const socialIcons = [
  { icon: 'Leaf',     bg: 'bg-emerald-900/60',    hover: 'hover:bg-emerald-800',   text: 'text-emerald-400' },
  { icon: 'Globe',   bg: 'bg-blue-900/60',       hover: 'hover:bg-blue-800',       text: 'text-blue-400' },
  { icon: 'Recycle', bg: 'bg-yellow-900/60',     hover: 'hover:bg-yellow-800',     text: 'text-yellow-400' },
  { icon: 'Droplet', bg: 'bg-cyan-900/60',       hover: 'hover:bg-cyan-800',       text: 'text-cyan-400' },
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-green-brand rounded-lg flex items-center justify-center text-white font-bold text-base shadow-green-sm">
                G
              </div>
              <span className="text-lg font-bold text-white tracking-tight">Green Survey</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Online environmental survey platform — where every voice counts for a sustainable green planet.
            </p>
            <div className="flex items-center gap-2 mt-4">
              {socialIcons.map(({ icon, bg, hover, text }) => (
                <button
                  key={icon}
                  className={`w-8 h-8 ${bg} ${hover} rounded-lg flex items-center justify-center ${text} transition-colors`}
                  aria-label={`Social link ${icon}`}
                >
                  <BigIcon name={icon} cls="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Links</h4>
            <ul className="space-y-2">
              {QUICK_LINKS.map(({ path, label, icon }) => (
                <li key={path}>
                  <Link
                    to={path}
                    className="text-sm text-gray-400 hover:text-green-brand transition-colors flex items-center gap-1.5"
                  >
                    <span className="opacity-60"><BigIcon name={icon} cls="w-3.5 h-3.5" /></span>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <span className="opacity-60"><BigIcon name="Mail" cls="w-3.5 h-3.5" /></span>
                admin@survey.edu.vn
              </li>
              <li className="flex items-center gap-2">
                <span className="opacity-60"><BigIcon name="Leaf" cls="w-3.5 h-3.5" /></span>
                Green Survey System
              </li>
              <li className="flex items-center gap-2">
                <span className="opacity-60"><BigIcon name="MapPin" cls="w-3.5 h-3.5" /></span>
                Green University — Vietnam
              </li>
              <li className="flex items-center gap-2">
                <span className="opacity-60"><BigIcon name="Clock" cls="w-3.5 h-3.5" /></span>
                Mon — Fri, 8:00–17:00
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            © 2026 Green Survey System. Contributing to a greener future.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            {['Privacy Policy', 'Terms of Service', 'Support'].map((label, i) => (
              <React.Fragment key={label}>
                {i > 0 && <span>·</span>}
                <button className="hover:text-green-brand transition-colors cursor-pointer">{label}</button>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

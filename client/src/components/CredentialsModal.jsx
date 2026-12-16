import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Modal from './Modal';

// Shown once after creating an account or resetting a password. The password is never stored in plain text.
export default function CredentialsModal({ open, title = 'Login details', who, email, password, onClose }) {
  const [copied, setCopied] = useState(false);
  const text = `Email: ${email}\nPassword: ${password}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch (e) { /* clipboard blocked */ }
  };
  return (
    <Modal open={open} title={title} onClose={onClose} maxWidth="max-w-md">
      <p className="text-sm text-muted">Give these details to <b className="text-ink">{who}</b>. This password is shown only once. They can change it later from Settings.</p>
      <div className="mt-4 space-y-2 rounded-lg p-4 font-mono text-sm" style={{ background: 'var(--hover)' }}>
        <p><span className="text-muted">Email&nbsp;&nbsp;&nbsp;&nbsp;</span> {email}</p>
        <p><span className="text-muted">Password</span> <b>{password}</b></p>
      </div>
      <div className="mt-5 flex justify-end gap-3">
        <button className="btn-ghost" onClick={copy}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy'}</button>
        <button className="btn-primary" onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
}

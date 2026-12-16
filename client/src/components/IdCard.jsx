import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import Barcode from './Barcode';
import { CapIcon } from './Logo';
import { INSTITUTION, PUBLIC_URL } from '../config';
import { photoUrl } from '../services/api';
import { formatDate, initials, ordinal } from '../utils/format';

// Portrait CR80 card, 54 x 85.6 mm. Every size inside is in mm, so it looks the same on screen and on paper.
// Colours are fixed (not theme variables) because the card is printed.
const GRAD = 'linear-gradient(150deg, #7c52e6 0%, #4b2aa8 70%, #3a1f8c 100%)';
const MUTED = '#7a74a0';
const FOOTER_H = 6.4;

const batchOf = (admission) => {
  const y = new Date(`${admission}T00:00:00`).getFullYear();
  return Number.isNaN(y) ? '—' : `${y} – ${y + INSTITUTION.cardValidityYears}`;
};

// Shrinks the name a little when a single word is very long, so it never spills outside the card
const nameSize = (name = '') => {
  const longest = Math.max(1, ...name.split(' ').map((w) => w.length));
  return longest > 14 ? 3.3 : longest > 11 ? 3.9 : 4.6;
};

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', fontSize: '2.9mm', lineHeight: 1.5 }}>
      <span style={{ width: '15.8mm', flexShrink: 0, color: MUTED, fontWeight: 600 }}>{label}</span>
      <span style={{ width: '2.2mm', flexShrink: 0, color: MUTED }}>:</span>
      <span style={{ fontWeight: 700, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value || '—'}</span>
    </div>
  );
}

function Header({ height, compact }) {
  const tile = compact ? 6.2 : 6.6;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: `${height}mm`, background: GRAD, color: '#fff' }}>
      <div style={{ position: 'absolute', right: '-8mm', top: '-9mm', width: '26mm', height: '26mm', borderRadius: '50%', background: 'rgba(255,255,255,.09)' }} />
      <div style={{ position: 'absolute', left: '-7mm', bottom: '2mm', width: '16mm', height: '16mm', borderRadius: '50%', background: 'rgba(255,255,255,.07)' }} />
      <div style={{ position: 'relative', textAlign: 'center', paddingTop: compact ? '3mm' : '2.8mm' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: `${tile}mm`, height: `${tile}mm`, borderRadius: '2mm', background: 'rgba(255,255,255,.18)', boxShadow: 'inset 0 0 0 .25mm rgba(255,255,255,.3)' }}>
          <CapIcon size={`${tile * 0.62}mm`} />
        </div>
        <div style={{ fontSize: '3.9mm', fontWeight: 800, lineHeight: 1.2, marginTop: '1.3mm' }}>{INSTITUTION.name}</div>
        {!compact && <div style={{ fontSize: '2.2mm', fontWeight: 500, opacity: 0.85, marginTop: '.2mm' }}>{INSTITUTION.tagline}</div>}
      </div>
      <svg viewBox="0 0 54 6" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: '-.4mm', width: '100%', height: '5.4mm', display: 'block' }}>
        <path d="M0 6V3.2C9 0 18 0 27 2.4S45 5.4 54 2.2V6Z" fill="#fff" />
      </svg>
    </div>
  );
}

function Footer({ children }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${FOOTER_H}mm`, background: GRAD, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.6mm', fontWeight: 700, letterSpacing: '.02em' }}>
      {children}
    </div>
  );
}

function Front({ s }) {
  const photo = photoUrl(s.profile_photo);
  return (
    <div className="idcard">
      <Header height={25} />
      <div style={{ position: 'absolute', left: '50%', top: '19.6mm', transform: 'translateX(-50%)', width: '21mm', height: '25mm', borderRadius: '3mm', background: '#efeafd', border: '.8mm solid #fff', boxShadow: '0 1.2mm 3mm -.8mm rgba(60,30,150,.55)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6a3fd9', fontWeight: 800, fontSize: '7mm' }}>
        {photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials(s.full_name)}
      </div>

      <div style={{ position: 'absolute', left: '4mm', right: '4mm', top: '46.6mm', height: '9.6mm', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ fontSize: `${nameSize(s.full_name)}mm`, fontWeight: 800, lineHeight: 1.12, color: '#4b2aa8', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{s.full_name}</div>
      </div>

      <div style={{ position: 'absolute', left: '6mm', right: '4mm', top: '57mm' }}>
        <Row label="Roll No" value={s.student_id} />
        <Row label="Department" value={s.department_code || s.department_name} />
        <Row label="Batch" value={batchOf(s.admission_date)} />
      </div>

      <div style={{ position: 'absolute', left: '7mm', right: '7mm', top: '71.4mm' }}>
        <Barcode value={s.student_id} style={{ display: 'block', width: '100%', height: '6.2mm' }} />
      </div>
      <Footer>Learn • Grow • Achieve</Footer>
    </div>
  );
}

function Back({ s }) {
  const [qr, setQr] = useState('');
  const verifyUrl = `${PUBLIC_URL}/verify/${s.student_id}`;
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(verifyUrl, { margin: 0, width: 300, errorCorrectionLevel: 'M', color: { dark: '#2a1670', light: '#ffffff' } }).then((u) => alive && setQr(u)).catch(() => {});
    return () => { alive = false; };
  }, [verifyUrl]);

  return (
    <div className="idcard">
      <Header height={19} compact />
      <div style={{ position: 'absolute', left: '50%', top: '22mm', transform: 'translateX(-50%)', textAlign: 'center' }}>
        <div style={{ width: '24mm', height: '24mm', padding: '2mm', borderRadius: '3mm', background: '#fff', boxShadow: '0 .8mm 2.6mm -.8mm rgba(60,30,150,.5), 0 0 0 .3mm #e6defb' }}>
          {qr && <img src={qr} alt="QR code to verify this card" style={{ width: '100%', height: '100%', display: 'block' }} />}
        </div>
        <div style={{ fontSize: '2.6mm', fontWeight: 700, color: '#4b2aa8', marginTop: '1.3mm' }}>Scan to verify</div>
      </div>

      <div style={{ position: 'absolute', left: '6mm', right: '4mm', top: '53.2mm' }}>
        <Row label="DOB" value={formatDate(s.date_of_birth)} />
        <Row label="Phone" value={s.phone} />
        <Row label="Year" value={`${ordinal(s.year_of_study)} year`} />
      </div>
      <div style={{ position: 'absolute', left: '6mm', right: '5mm', top: '67.4mm', fontSize: '2.1mm', lineHeight: 1.35, color: MUTED }}>
        If found, please return to {INSTITUTION.name} · {INSTITUTION.phone}
      </div>
      <div style={{ position: 'absolute', right: '5mm', bottom: `${FOOTER_H + 1.2}mm`, textAlign: 'center', fontSize: '2mm', color: MUTED, fontWeight: 600 }}>
        <div style={{ width: '16mm', borderTop: `.25mm solid ${MUTED}`, paddingTop: '.4mm' }}>Principal</div>
      </div>
      <Footer>{INSTITUTION.website}</Footer>
    </div>
  );
}

// side: 'front' | 'back' | 'both'
export default function IdCard({ student, side = 'both', zoom = false }) {
  return (
    <div className={zoom ? 'idcard-zoom' : ''} style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '6mm' }}>
      {side !== 'back' && <Front s={student} />}
      {side !== 'front' && <Back s={student} />}
    </div>
  );
}

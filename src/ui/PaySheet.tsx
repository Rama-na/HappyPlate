import { useEffect, useRef, useState } from 'react';
import { rupees } from '../lib/store';

const UPI = ['Google Pay', 'PhonePe', 'Paytm', 'Another UPI app'];

/**
 * Stand-in for the payment window. It collects nothing: choosing a method simply
 * waits a moment and succeeds. Razorpay Checkout replaces this component.
 */
export function PaySheet({ amount, onPaid, onClose }: {
  amount: number;
  onPaid: (method: string) => void;
  onClose: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const timer = useRef(0);
  const [phase, setPhase] = useState<'pick' | 'wait' | 'failed'>('pick');
  const [method, setMethod] = useState('');

  useEffect(() => {
    const el = box.current;
    if (el && !el.open) el.showModal();
    return () => window.clearTimeout(timer.current);
  }, []);

  const pay = (m: string, ok = true) => {
    setMethod(m);
    setPhase('wait');
    timer.current = window.setTimeout(() => (ok ? onPaid(m) : setPhase('failed')), 1500);
  };

  return (
    <dialog
      ref={box} className="pay" aria-labelledby="pay-h"
      onCancel={(e) => { e.preventDefault(); if (phase !== 'wait') onClose(); }}
      onClick={(e) => { if (e.target === box.current && phase !== 'wait') onClose(); }}
    >
      <div className="pay__in">
        <div className="pay__top">
          <h2 id="pay-h">Pay {rupees(amount)}</h2>
          {phase !== 'wait' && <button type="button" className="pay__x" onClick={onClose}>Close</button>}
        </div>

        {phase === 'pick' && (
          <>
            <p className="notice">Preview only. Tap any option to continue. No money is taken.</p>
            <h3>UPI</h3>
            <ul className="pay__list">
              {UPI.map((m) => <li key={m}><button type="button" onClick={() => pay(m)}>{m}</button></li>)}
            </ul>
            <h3>Other ways</h3>
            <ul className="pay__list">
              <li><button type="button" onClick={() => pay('Card')}>Credit or debit card</button></li>
            </ul>
            <button type="button" className="textbtn" onClick={() => pay('Google Pay', false)}>
              Show what a failed payment looks like
            </button>
          </>
        )}

        {phase === 'wait' && (
          <div className="pay__state" role="status">
            <span className="spin" aria-hidden="true" />
            <p>Waiting for {method}</p>
          </div>
        )}

        {phase === 'failed' && (
          <div className="pay__state" role="alert">
            <p><strong>The payment didn&rsquo;t go through.</strong></p>
            <p>Nothing was charged. Your bowls are still here.</p>
            <button type="button" className="btn btn--full" onClick={() => setPhase('pick')}>Try again</button>
          </div>
        )}
      </div>
    </dialog>
  );
}

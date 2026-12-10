import React, { useState, useEffect, useRef } from 'react';
import Icon from '../Icon';
import { useApp } from '../../store/appContext';

export default function NewRequestDrawer({ isOpen, onClose, onCancel = onClose, onSubmit }) {
  const { draft, setDraft, notify } = useApp();
  const [title, setTitle] = useState(draft.title);
  const [description, setDescription] = useState(draft.description);
  const [touched, setTouched] = useState({});
  const drawerRef = useRef(null);
  const titleRef = useRef(null);
  const descriptionRef = useRef(null);
  const [draftWasSavedOnOpen] = useState(
    draft.title.trim().length > 0 ||
    draft.description.trim().length > 0
  );
  const [showDraftRestored, setShowDraftRestored] = useState(draftWasSavedOnOpen);

  useEffect(() => {
    if (isOpen && drawerRef.current) {
      drawerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const titleError = title.trim().length === 0 ? 'Describe your concern briefly.' : title.length > 80 ? 'Describe your concern briefly.' : '';
  const descriptionError = description.trim().length === 0 ? 'Describe what is happening.' : description.length > 1000 ? 'Describe what is happening.' : '';

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ title: true, description: true });
    if (titleError || descriptionError) {
      const errorCount = (titleError ? 1 : 0) + (descriptionError ? 1 : 0);
      notify({ announce: `Please fix ${errorCount} ${errorCount === 1 ? 'error' : 'errors'}` });
      if (titleError) titleRef.current?.focus();
      else if (descriptionError) descriptionRef.current?.focus();
      return;
    }
    onSubmit({
      title: title.trim(),
      description: description.trim(),
    });
    setTitle(''); setDescription('');
    setDraft({ title: '', description: '' });
  };

  const updateDraft = (next) => setDraft({ title: next.title ?? title, description: next.description ?? description });

  return (
    <section
      ref={drawerRef}
      className="w-full bg-surface-container rounded-xl p-space-xl shadow-xl transition-all duration-300"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between pb-space-md border-b border-outline-variant/30">
        <div className="flex items-center gap-space-md">
          {/* 36x36 tile */}
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Icon name="support_agent" size={20} />
          </div>
          <div className="flex flex-col">
            <h2 className="text-headline-md text-on-surface font-semibold leading-tight">
              Submit a Help Request
            </h2>
            <span className="text-body-sm text-on-surface-variant mt-0.5">
              IT Admins and Technicians are notified when you send it.
            </span>
          </div>
        </div>

        {/* 32x32 close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="min-h-11 min-w-11 rounded-lg bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80"
        >
          <Icon name="close" size={18} />
        </button>
      </div>

      {showDraftRestored && (
        <div className="flex items-center justify-between gap-space-sm pt-space-sm">
          <span className="text-body-sm text-outline">Draft restored.</span>
          <button
            type="button"
            onClick={() => {
              setTitle('');
              setDescription('');
              setTouched({});
              setDraft({ title: '', description: '' });
              setShowDraftRestored(false);
            }}
            className="min-h-11 px-space-sm rounded-lg text-primary text-body-sm"
          >
            Discard draft
          </button>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-space-lg pt-space-md">
        {/* 1. Concern */}
        <div className="flex flex-col gap-space-xs">
          <label className="text-label-caps text-on-surface-variant uppercase tracking-wider font-semibold">
            CONCERN *
          </label>
          <input
            ref={titleRef}
            type="text"
            value={title}
            maxLength={80}
            aria-invalid={Boolean(touched.title && titleError)}
            aria-describedby="title-error"
            onBlur={() => setTouched((value) => ({ ...value, title: true }))}
            onChange={(e) => { setTitle(e.target.value); updateDraft({ title: e.target.value }); }}
            placeholder="e.g. Cannot connect to Boardroom 201 display"
            className="w-full min-h-11 px-space-md bg-surface-container-lowest text-on-surface rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary/80 placeholder:text-outline text-body-default"
          />
          <div className="flex justify-between text-body-sm"><span id="title-error" role="alert" className="text-error">{touched.title && titleError}</span><span className={title.length >= 72 ? 'text-warning' : 'text-outline'}>{title.length}/80</span></div>
        </div>

        {/* 2. Description */}
        <div className="flex flex-col gap-space-xs">
          <label className="text-label-caps text-on-surface-variant uppercase tracking-wider font-semibold">
            DESCRIPTION
          </label>
          <textarea
            ref={descriptionRef}
            rows={3}
            value={description}
            maxLength={1000}
            aria-invalid={Boolean(touched.description && descriptionError)}
            aria-describedby="description-error"
            onBlur={() => setTouched((value) => ({ ...value, description: true }))}
            onChange={(e) => { setDescription(e.target.value); updateDraft({ description: e.target.value }); }}
            placeholder="Describe what is happening..."
            className="w-full p-space-md resize-none bg-surface-container-lowest text-on-surface rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary/80 placeholder:text-outline text-body-default"
          />
          <div className="flex items-center justify-between text-body-sm pt-space-xs">
            <span id="description-error" role="alert" className="text-error">{touched.description && descriptionError}</span>
            <span className={description.length >= 900 ? 'text-warning' : 'text-outline'}>{description.length}/1000</span>
          </div>
        </div>

        {/* 3. Button row */}
        <div className="flex justify-end items-center gap-space-md pt-space-sm">
          <button
            type="button"
            onClick={onCancel}
            className="px-space-lg py-space-sm rounded-lg bg-surface-container-high text-body-medium text-on-surface hover:bg-surface-container-highest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`px-space-xl py-space-sm rounded-lg text-on-primary text-headline-sm font-semibold shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80 ${
              'bg-primary hover:opacity-95 active:scale-[0.98]'
            }`}
          >
            Submit Request
          </button>
        </div>
      </form>
    </section>
  );
}

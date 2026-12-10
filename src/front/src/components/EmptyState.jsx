export default function EmptyState({ title, description, actionLabel, onAction }) {
  return <div className="empty-state"><p className="empty-symbol" aria-hidden="true">♫</p><p className="empty-title">{title}</p><p className="empty-description">{description}</p>{actionLabel && onAction && <button type="button" className="secondary-button" onClick={onAction}>{actionLabel}</button>}</div>
}

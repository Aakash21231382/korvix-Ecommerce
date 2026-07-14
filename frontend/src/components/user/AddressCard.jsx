import React from 'react';
import { FiMapPin, FiEdit2, FiTrash2 } from 'react-icons/fi';

const TYPE_COLOR = { home: '#6366f1', work: '#0ea5e9', other: '#10b981' };
const TYPE_ICON  = { home: '🏠', work: '🏢', other: '📍' };

/**
 * AddressCard
 * Props:
 *   address   : { id, full_name, phone, address_line1, address_line2,
 *                 city, state, pincode, country, address_type, is_default }
 *   selectable  : bool — shows radio + highlights on select
 *   selected    : bool
 *   onSelect(id): fn
 *   onEdit(id)  : fn
 *   onDelete(id): fn
 *   onSetDefault(id): fn
 */
const AddressCard = ({
  address,
  selectable = false,
  selected = false,
  onSelect,
  onEdit,
  onDelete,
  onSetDefault,
}) => {
  const typeColor = TYPE_COLOR[address.address_type] || '#6b7280';
  const typeIcon  = TYPE_ICON[address.address_type]  || '📍';

  const borderColor = selected ? 'var(--primary)' : address.is_default ? '#c7d2fe' : 'var(--border)';
  const bg = selected ? '#f0f4ff' : '#fff';

  return (
    <div
      className="card border-0 rounded-4 h-100"
      style={{
        border: `2px solid ${borderColor}`,
        background: bg,
        cursor: selectable ? 'pointer' : 'default',
        transition: 'all 0.15s',
      }}
      onClick={() => selectable && onSelect?.(address.id)}
    >
      <div className="card-body p-4">
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-2">
          <div className="d-flex align-items-center gap-2">
            {selectable && (
              <input
                type="radio"
                readOnly
                checked={selected}
                className="form-check-input mt-0"
              />
            )}
            <span className="fw-bold" style={{ fontSize: 15 }}>{address.full_name}</span>
            <span
              className="badge fw-semibold text-capitalize"
              style={{ fontSize: 11, background: `${typeColor}20`, color: typeColor }}
            >
              {typeIcon} {address.address_type}
            </span>
            {address.is_default && (
              <span className="badge fw-semibold" style={{ background: '#d1fae5', color: '#065f46', fontSize: 11 }}>
                Default
              </span>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="d-flex gap-2 mb-3">
          <FiMapPin size={14} className="flex-shrink-0 mt-1" style={{ color: 'var(--gray)' }} />
          <div style={{ fontSize: 13, color: 'var(--gray)', lineHeight: 1.65 }}>
            {address.address_line1}
            {address.address_line2 ? `, ${address.address_line2}` : ''}<br />
            {address.city}, {address.state} — {address.pincode}<br />
            📞 {address.phone}
          </div>
        </div>

        {/* Actions */}
        {(onSetDefault || onEdit || onDelete) && (
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {!address.is_default && onSetDefault && (
              <button
                className="btn btn-sm btn-outline-primary rounded-3 fw-medium"
                style={{ fontSize: 12 }}
                onClick={(e) => { e.stopPropagation(); onSetDefault(address.id); }}
              >
                Set Default
              </button>
            )}
            {onEdit && (
              <button
                className="btn btn-sm btn-outline-secondary rounded-3 d-flex align-items-center gap-1"
                style={{ fontSize: 12 }}
                onClick={(e) => { e.stopPropagation(); onEdit(address.id); }}
              >
                <FiEdit2 size={12} /> Edit
              </button>
            )}
            {onDelete && (
              <button
                className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
                style={{ fontSize: 12 }}
                onClick={(e) => { e.stopPropagation(); onDelete(address); }}
              >
                <FiTrash2 size={12} /> Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressCard;

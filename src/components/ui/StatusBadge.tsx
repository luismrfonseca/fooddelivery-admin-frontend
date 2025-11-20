'use client';

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

const variantStyles = {
  default: 'bg-gray-100 text-gray-800',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
};

// Auto-detect variant based on common status strings
function getVariantFromStatus(status: string): StatusBadgeProps['variant'] {
  const statusLower = status.toLowerCase();

  if (
    ['active', 'approved', 'completed', 'delivered', 'success', 'available'].some(
      (s) => statusLower.includes(s)
    )
  ) {
    return 'success';
  }

  if (
    ['pending', 'preparing', 'in_transit', 'processing'].some((s) =>
      statusLower.includes(s)
    )
  ) {
    return 'warning';
  }

  if (
    ['inactive', 'cancelled', 'failed', 'rejected', 'denied'].some((s) =>
      statusLower.includes(s)
    )
  ) {
    return 'danger';
  }

  if (['new', 'assigned', 'confirmed'].some((s) => statusLower.includes(s))) {
    return 'info';
  }

  return 'default';
}

export default function StatusBadge({ status, variant }: StatusBadgeProps) {
  const effectiveVariant = variant || getVariantFromStatus(status);

  // Format status for display
  const displayStatus = status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantStyles[effectiveVariant]}`}
    >
      {displayStatus}
    </span>
  );
}

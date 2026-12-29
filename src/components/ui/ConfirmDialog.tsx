import type { ReactNode } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: ReactNode;
  cancelLabel: ReactNode;
  variant?: 'default' | 'danger';
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = 'default',
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      className="max-w-sm"
    >
      <div className="flex flex-col gap-4">
        {description && (
          <p className="font-body text-body-sm text-on-surface-variant">{description}</p>
        )}
      </div>
      <div className="flex justify-end gap-2.5">
        <Button
          variant="outline"
          size="md"
          onClick={onClose}
          className="max-lg:min-h-11"
        >
          {cancelLabel}
        </Button>
        <Button
          variant={variant === 'danger' ? 'danger' : 'primary'}
          size="md"
          onClick={onConfirm}
          className="max-lg:min-h-11"
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

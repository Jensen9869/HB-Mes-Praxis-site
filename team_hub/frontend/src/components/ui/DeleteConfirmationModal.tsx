import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, Trash2 } from 'lucide-react';

export interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  title: string;
  itemName: string;
  itemType?: 'Person' | 'Team' | 'Group' | 'Record';
  isDeleting?: boolean;
}

export const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemName,
  itemType = 'Record',
  isDeleting = false,
}) => {
  const handleConfirm = async () => {
    try {
      await onConfirm();
      onClose();
    } catch {
      // Error handled by parent component state
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="sm">
      <div className="space-y-5 text-white">
        <div className="flex items-start gap-3.5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-sm text-red-300">
              Permanent Deletion Warning
            </p>
            <p className="text-neutral-300 leading-relaxed">
              Are you sure you want to remove <span className="font-bold text-white">&quot;{itemName}&quot;</span> from TeamHub?
            </p>
            <p className="text-neutral-400">
              This action will remove the record from public and internal TeamHub listings.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={handleConfirm}
            disabled={isDeleting}
            icon={<Trash2 className="w-4 h-4" />}
          >
            {isDeleting ? 'Deleting...' : `Confirm & Delete ${itemType}`}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

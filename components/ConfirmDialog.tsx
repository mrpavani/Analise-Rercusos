import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info';
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
    variant = 'danger'
}) => {
    if (!isOpen) return null;

    const variantStyles = {
        danger: {
            icon: 'text-red-500',
            iconBg: 'bg-red-50',
            button: 'bg-red-600 hover:bg-red-700 text-white shadow-red-200'
        },
        warning: {
            icon: 'text-amber-500',
            iconBg: 'bg-amber-50',
            button: 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-200'
        },
        info: {
            icon: 'text-[#FF4500]',
            iconBg: 'bg-orange-50',
            button: 'btn-premium'
        }
    };

    const styles = variantStyles[variant];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-all"
                onClick={onClose}
            />

            {/* Dialog */}
            <div className="relative bg-white rounded-[32px] shadow-premium max-w-md w-full p-10 animate-in zoom-in-95 duration-300 border border-white/20">
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                >
                    <X size={20} strokeWidth={1.5} />
                </button>

                <div className="flex flex-col items-center text-center">
                    {/* Icon */}
                    <div className={`w-16 h-16 rounded-[24px] ${styles.iconBg} flex items-center justify-center mb-6 shadow-sm`}>
                        <AlertTriangle size={32} className={styles.icon} strokeWidth={1.5} />
                    </div>

                    {/* Content */}
                    <h3 className="text-2xl font-extrabold text-slate-900 mb-3 tracking-tight">
                        {title}
                    </h3>
                    <p className="text-slate-500 mb-10 font-medium leading-relaxed">
                        {message}
                    </p>

                    {/* Actions */}
                    <div className="flex gap-4 w-full">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-4 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-2xl transition-all active:scale-[0.98] text-sm uppercase tracking-wider border border-slate-100"
                        >
                            {cancelText}
                        </button>
                        <button
                            onClick={() => {
                                onConfirm();
                                onClose();
                            }}
                            className={`flex-1 px-4 py-4 ${styles.button} font-bold rounded-2xl transition-all shadow-xl active:scale-[0.98] text-sm uppercase tracking-wider`}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

import { useEffect, useRef, type ReactNode } from "react";

type Props = { open: boolean; onClose: () => void; width: string; children: ReactNode };

export function Modal({ open, onClose, width, children }: Props) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (open && !ref.current?.open) ref.current?.showModal();
        if (!open && ref.current?.open) ref.current.close();
    }, [open]);

    return (
        <dialog ref={ref} onClose={onClose} className={`m-auto ${width} rounded-2xl p-6 shadow-xl backdrop:bg-black/40`}>
            {open && children}
        </dialog>
    );
}

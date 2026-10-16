import { PaymentHealthSection } from './PaymentHealthSection';
import { OutboxSection } from './OutboxSection';
import { TestEmailSection } from './TestEmailSection';

const System = () => {
    return (
        <div className="flex flex-col flex-1 h-full overflow-hidden relative">
            <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 w-full">
                <div className="w-full max-w-5xl mx-auto space-y-3 pb-20 mt-2">
                    <div>
                        <h1 className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-white mb-1">System</h1>
                        <p className="text-[13.5px] text-slate-500 dark:text-slate-400">
                            Operational checks for the payment and booking services.
                        </p>
                    </div>

                    <PaymentHealthSection />
                    <OutboxSection />
                    <TestEmailSection />
                </div>
            </div>
        </div>
    );
};

export default System;

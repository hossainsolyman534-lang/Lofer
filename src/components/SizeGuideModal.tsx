import { motion, AnimatePresence } from "motion/react";
import { X, Ruler } from "lucide-react";

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SizeGuideModal({ isOpen, onClose }: SizeGuideModalProps) {
  const sizeData = [
    { eu: "39", uk: "5.5", us: "6.5", insoleCm: "24.5", fitsInches: "9.6" },
    { eu: "40", uk: "6", us: "7", insoleCm: "25.0", fitsInches: "9.8" },
    { eu: "41", uk: "7", us: "8", insoleCm: "25.5", fitsInches: "10.0" },
    { eu: "42", uk: "8", us: "9", insoleCm: "26.0", fitsInches: "10.2" },
    { eu: "43", uk: "9", us: "10", insoleCm: "26.5", fitsInches: "10.4" },
    { eu: "44", uk: "10", us: "11", insoleCm: "27.0", fitsInches: "10.6" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            id="size-guide-overlay"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800"
            id="size-guide-modal"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              id="size-guide-close-btn"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-red-50 dark:bg-red-950/30 text-amber-900 dark:text-amber-500 rounded-xl">
                <Ruler className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-zinc-950 dark:text-white font-sans">
                  Size Guide & Measurements
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Select your perfect fit before ordering
                </p>
              </div>
            </div>

            {/* Sizes Table */}
            <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300 border-b border-zinc-200 dark:border-zinc-800 font-medium">
                    <th className="px-4 py-3">EU Size</th>
                    <th className="px-4 py-3">UK Size</th>
                    <th className="px-4 py-3">US Size</th>
                    <th className="px-4 py-3">Insole (cm)</th>
                    <th className="px-4 py-3">Insole (inch)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-zinc-600 dark:text-zinc-400">
                  {sizeData.map((row) => (
                    <tr
                      key={row.eu}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-white">
                        {row.eu}
                      </td>
                      <td className="px-4 py-3">{row.uk}</td>
                      <td className="px-4 py-3">{row.us}</td>
                      <td className="px-4 py-3 font-mono">{row.insoleCm} cm</td>
                      <td className="px-4 py-3 font-mono">{row.fitsInches}″</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Measurement Tips */}
            <div className="mt-6 p-4 bg-amber-50/50 dark:bg-amber-950/10 rounded-xl border border-amber-100/60 dark:border-amber-900/20 text-xs text-amber-900 dark:text-amber-400">
              <span className="font-semibold block mb-1">💡 How to measure?</span>
              পা সমতল মেঝের উপর রেখে গোড়ালি থেকে বুড়ো আঙুল পর্যন্ত সোজা মেপে নিন। প্রাপ্ত মাপের সাথে মিলিয়ে আপনার সঠিক সাইজ পিয় করুন। দুটি সাইজের মাঝামাঝি হলে বড় সাইজটি সিলেক্ট করার পরামর্শ রইল।
            </div>

            {/* Footer action */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={onClose}
                className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 rounded-xl font-medium transition-colors"
                id="size-guide-confirm-btn"
              >
                Okay, Got it
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

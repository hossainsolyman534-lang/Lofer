import { motion, AnimatePresence } from "motion/react";
import { X, ShieldCheck, Wallet } from "lucide-react";

interface PolicyModalProps {
  isOpen: boolean;
  type: "privacy" | "terms";
  onClose: () => void;
}

export default function PolicyModal({ isOpen, type, onClose }: PolicyModalProps) {
  const content = {
    privacy: {
      title: "Privacy Policy",
      subtitle: "আপনার ব্যক্তিগত তথ্যের নিরাপত্তা আমাদের প্রতিশ্রুতি",
      icon: <ShieldCheck className="w-6 h-6 text-green-600 dark:text-green-400" />,
      body: [
        {
          heading: "তথ্য সংগ্রহ ও ব্যবহার",
          text: "অর্ডার কনফার্ম করার জন্য আমরা আপনার নাম, ফোন নম্বর, এবং ডেলিভারি ঠিকানা সংগ্রহ করি। এই তথ্য শুধুমাত্র আপনার পার্সেল ডেলিভারি ও কাস্টমার সাপোর্টের জন্য ব্যবহৃত হয়।"
        },
        {
          heading: "তথ্য শেয়ারিং",
          text: "আমরা কোনো অবস্থাতেই আপনার পার্সোনাল আইডি অন্য কোনো থার্ড পার্টির কাছে বিক্রয় বা শেয়ার করি না। শুধুমাত্র নির্ভরযোগ্য কুরিয়ার পার্টনারদের সাথে ডেলিভারির উদ্দেশ্যে ঠিকানা ও ফোন নম্বর শেয়ার করা হয়।"
        },
        {
          heading: "কুকিজ এবং পিক্সেল ট্র্যাকিং",
          text: "আমাদের সাইটের ভিজিটরদের রি-টার্গেটিং বিজ্ঞাপন দেখানোর উদ্দেশ্যে ফেসবুক পিক্সেল এবং গুগল ট্যাগ ম্যানেজার-এর মতো কুকিজ সার্ভিসসমূহ ব্যবহার করা হতে পারে।"
        }
      ]
    },
    terms: {
      title: "Terms & Conditions",
      subtitle: "আমাদের শর্তাবলি ও ডেলিভারি নীতিমালা",
      icon: <Wallet className="w-6 h-6 text-amber-600 dark:text-amber-400" />,
      body: [
        {
          heading: "১. অর্ডার কনফার্মেশন",
          text: "অর্ডার ফর্ম সাবমিট করার পর আমাদের টিম মোবাইল ফোনে আপনার সাথে যোগাযোগ করে অর্ডারটি কনফার্ম করবে। সঠিক ফোন নম্বর দেওয়া বাধ্যতামূলক।"
        },
        {
          heading: "২. পেমেন্ট ও ডেলিভারি",
          text: "আমরা ক্যাশ অন ডেলিভারি (Cash On Delivery) দিয়ে থাকি। ঢাকা সিটির ভেতরে ডেলিভারি চার্জ ৮০ টাকা এবং বাহিরে ১৫০ টাকা। ডেলিভারি সাধারণত ২৪ থেকে ৭২ ঘণ্টার মধ্যে সম্পন্ন হয়।"
        },
        {
          heading: "৩. রিটার্ন ও এক্সচেঞ্জ পলিসি",
          text: "ডেলিভারি ম্যানের সামনে প্রোডাক্ট ট্রায়াল বা দেখে নেবেন। সাইজ নিয়ে সমস্যা থাকলে বা যেকোনো ম্যানুফ্যাকচারিং ত্রুটি থাকলে ৩ দিনের মধ্যে আমাদের যোগাযোগ করুন। ট্রায়াল করা ব্যতীত ফ্রেশ কন্ডিশনে থাকলে পণ্য এক্সচেঞ্জ বা ফুল রিফান্ড দেওয়া হবে।"
        }
      ]
    }
  };

  const active = content[type];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            id="policy-overlay"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800"
            id="policy-modal-box"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              id="policy-close-btn"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-zinc-50 dark:bg-zinc-800/85 rounded-xl">
                {active.icon}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-zinc-950 dark:text-white font-sans">
                  {active.title}
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {active.subtitle}
                </p>
              </div>
            </div>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 text-sm text-zinc-600 dark:text-zinc-300">
              {active.body.map((section, idx) => (
                <div key={idx} className="space-y-1.5">
                  <h4 className="font-semibold text-zinc-900 dark:text-white">
                    {section.heading}
                  </h4>
                  <p className="leading-relaxed">{section.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={onClose}
                className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 rounded-xl font-medium transition-colors"
                id="policy-ok-btn"
              >
                পড়া হয়েছে / Agree
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

import { PhoneIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/ui/Icons";

const features = [
  { Icon: TruckIcon, title: "Fast Delivery", text: "Dhaka 1-2 din, baire 3-5 din" },
  { Icon: ShieldIcon, title: "Cash on Delivery", text: "Hate peye taka din" },
  { Icon: ReturnIcon, title: "Easy Exchange", text: "7 diner moddhe exchange" },
  { Icon: PhoneIcon, title: "24/7 Support", text: "Call ba WhatsApp e jogajog" },
];

export default function Features() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {features.map(({ Icon, title, text }) => (
        <div key={title} className="glass-card flex flex-col items-center gap-2.5 rounded-2xl p-4 text-center sm:flex-row sm:items-center sm:gap-4 sm:p-5 sm:text-left">
          <div className="glass-pill grid h-11 w-11 shrink-0 place-items-center rounded-full text-brand-600 sm:h-12 sm:w-12">
            <Icon />
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-700 sm:text-sm">{title}</p>
            <p className="mt-0.5 text-[11px] text-foreground/65 sm:text-xs">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

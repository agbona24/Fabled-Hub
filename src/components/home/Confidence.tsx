import { CardIcon, ChevronIcon, DiamondIcon, ReturnIcon, TruckIcon } from "../icons";

// What the shop promises, worded to match how ordering actually works:
// orders are confirmed and paid with Fabled Hub directly on WhatsApp.
const promises = [
  { title: "Premium Quality", text: "Carefully chosen pieces for comfort, fit and everyday confidence.", Icon: DiamondIcon },
  { title: "Nationwide Delivery", text: "We deliver across Nigeria. Your delivery details are confirmed with you on WhatsApp.", Icon: TruckIcon },
  { title: "Secure Payment", text: "No card details are entered on this site. Payment is arranged directly with Fabled Hub.", Icon: CardIcon },
  { title: "Easy Returns", text: "A question about fit or a return? Message us on WhatsApp and we will help you sort it out.", Icon: ReturnIcon },
];

const questions = [
  { q: "How do I place an order?", a: "Add your pieces to the cart, choose your sizes and fill in your delivery details. WhatsApp then opens with your order written out. Tap send and we will confirm it with you." },
  { q: "How do I pay?", a: "Payment is arranged directly with Fabled Hub on WhatsApp. You never enter card details on this website." },
  { q: "Do you deliver outside my city?", a: "Yes, we deliver nationwide. Your delivery fee and details are confirmed with you on WhatsApp." },
  { q: "I'm not sure about my size. Can you help?", a: "Of course. Tap “Ask about sizes on WhatsApp” on any product and tell us your usual size. We will advise you before you order." },
  { q: "What if an item is out of stock?", a: "Out of stock items show a Notify Me button. Tap it to send us a WhatsApp message and we will let you know when it is back." },
];

export function Confidence({ whatsapp }: { whatsapp: string }) {
  return (
    <section aria-labelledby="confidence-title" className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-24">
      <div data-reveal className="flex flex-col items-center text-center">
        <p className="eyebrow text-burgundy">Shop with Confidence</p>
        <h2 id="confidence-title" className="mt-3 font-serif text-[clamp(2.3rem,5vw,3.8rem)] leading-none font-semibold text-plum">Made Easy, From Cart to Door</h2>
      </div>

      <ul className="mt-10 grid gap-px overflow-hidden rounded-[1.5rem] border border-sand bg-sand sm:grid-cols-2 lg:grid-cols-4">
        {promises.map(({ title, text, Icon }) => (
          <li key={title} data-reveal className="flex flex-col gap-3 bg-ivory p-6 md:p-8">
            <span className="grid size-12 place-items-center rounded-full bg-blush text-burgundy">
              <Icon className="size-6" />
            </span>
            <h3 className="font-serif text-2xl font-semibold text-plum">{title}</h3>
            <p className="text-sm leading-relaxed text-neutral-600">{text}</p>
          </li>
        ))}
      </ul>

      <div id="help" className="mx-auto mt-14 max-w-3xl scroll-mt-28">
        <h3 data-reveal className="text-center font-serif text-3xl font-semibold text-plum">Questions, Answered</h3>
        <div className="mt-6 divide-y divide-sand border-y border-sand">
          {questions.map(({ q, a }) => (
            <details key={q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronIcon className="size-5 shrink-0 text-burgundy transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-neutral-600">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-neutral-600">
          Still have a question?{" "}
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-burgundy underline underline-offset-4">Chat with us on WhatsApp</a>
        </p>
      </div>
    </section>
  );
}

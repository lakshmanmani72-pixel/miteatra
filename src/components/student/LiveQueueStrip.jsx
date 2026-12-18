import { BellRing, ChefHat, Clock, Ticket } from "lucide-react";

export default function LiveQueueStrip({
  ready = [],
  preparing = [],
  waiting = [],
  nextToken = 1,
  loading = false
}) {
  return (
    <section className="mt-7 rounded-3xl border border-[#D9BFA8] bg-[#FFF9F2] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8D8D0] pb-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#702632]">
            LIVE CANTEEN QUEUE
          </p>
          <h3 className="mt-1 text-lg font-bold text-[#302522]">
            Active Token Board
          </h3>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-[#702632] px-4 py-2 text-xs font-bold text-[#FFF9F2]">
          <Ticket size={15} />
          <span>Next Token: #{loading ? "…" : nextToken}</span>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E8D8D0] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-green-700">
            <BellRing size={15} />
            <span>Ready for Pickup ({ready.length})</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {ready.length > 0 ? (
              ready.map((t) => (
                <span
                  key={t.id || t.token_number}
                  className="rounded-full bg-green-100 px-3 py-1 text-sm font-extrabold text-green-800"
                >
                  #{t.token_number}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#806D65]">No tokens ready yet</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8D8D0] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#702632]">
            <ChefHat size={15} />
            <span>Preparing ({preparing.length})</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {preparing.length > 0 ? (
              preparing.map((t) => (
                <span
                  key={t.id || t.token_number}
                  className="rounded-full bg-[#F3E9DC] px-3 py-1 text-sm font-extrabold text-[#702632]"
                >
                  #{t.token_number}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#806D65]">Kitchen is clear</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8D8D0] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <Clock size={15} />
            <span>In Queue ({waiting.length})</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {waiting.length > 0 ? (
              waiting.slice(0, 8).map((t) => (
                <span
                  key={t.id || t.token_number}
                  className="rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-800"
                >
                  #{t.token_number}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#806D65]">No waiting orders</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}


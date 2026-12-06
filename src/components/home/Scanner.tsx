import { Barcode, QrCode, ReceiptText } from "lucide-react";

type Props = {
  onScanProduct: () => void;
  onScanReceipt: () => void;
  onDemoReceipt: () => void;
};

export function Scanner({ onScanProduct, onScanReceipt, onDemoReceipt }: Props) {
  return (
    <section
      id="scanner"
      aria-labelledby="scanner-title"
      className="scroll-mt-6 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7"
    >
      <h2 id="scanner-title" className="font-display text-base font-semibold sm:text-lg">
        Сканер
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Наведите камеру — остальное посчитаем сами.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onScanProduct}
          className="group flex min-h-40 cursor-pointer flex-col justify-between rounded-3xl bg-primary p-4 text-left text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5"
        >
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary-foreground/20">
            <Barcode className="size-7" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-extrabold leading-tight sm:text-lg">
              Сканировать товар
            </span>
            <span className="mt-1 block text-xs font-medium opacity-85">
              Честный ЗНАК / штрихкод
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onScanReceipt}
          className="group flex min-h-40 cursor-pointer flex-col justify-between rounded-3xl border-2 border-primary bg-primary-soft p-4 text-left text-accent-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5"
        >
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-card text-primary">
            <QrCode className="size-7" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-extrabold leading-tight sm:text-lg">
              Сканировать чек
            </span>
            <span className="mt-1 block text-xs font-medium text-muted-foreground">
              QR-код — продукты в холодильник
            </span>
          </span>
        </button>
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={onDemoReceipt}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground underline decoration-dotted underline-offset-4 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ReceiptText className="size-3.5" aria-hidden="true" />
          Загрузить тестовый чек (демо)
        </button>
      </div>
    </section>
  );
}

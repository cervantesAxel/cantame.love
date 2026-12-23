import { Toaster } from "sonner";

function AppToaster() {
  return (
    <Toaster
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border-plum/10 !bg-white !font-sans !text-ink !shadow-soft",
          description: "!text-ink-soft",
        },
      }}
    />
  );
}

export { AppToaster };

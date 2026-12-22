import { Toaster } from "sonner";

function AppToaster() {
  return (
    <Toaster
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border-ink-800/10 !bg-white !font-sans !text-ink-800 !shadow-soft",
          description: "!text-ink-500",
        },
      }}
    />
  );
}

export { AppToaster };

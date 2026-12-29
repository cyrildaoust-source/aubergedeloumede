import { Toaster as Sonner, type ToasterProps } from "sonner";

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      theme="system"
      mobileOffset={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }}
      style={{
        "--normal-bg": "var(--foreground)", "--normal-text": "var(--background)", "--normal-border": "var(--foreground)",
        "--border-radius": "var(--radius)", fontFamily: "inherit",
      } as React.CSSProperties}
      toastOptions={{ style: { fontSize: 15 }, actionButtonStyle: { height: 36, padding: "0 12px", fontSize: 15, background: "var(--background)", color: "var(--foreground)" } }}
      {...props}
    />
  );
}

export { Toaster };

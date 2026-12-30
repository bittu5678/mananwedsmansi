import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-white/95 group-[.toaster]:backdrop-blur-xl group-[.toaster]:text-amber-950 group-[.toaster]:border-amber-100/80 group-[.toaster]:shadow-xl group-[.toaster]:shadow-amber-900/15 group-[.toaster]:rounded-xl group-[.toaster]:font-medium",
          description: "group-[.toast]:text-stone-500 group-[.toast]:text-sm",
          actionButton: "group-[.toast]:bg-gradient-to-r group-[.toast]:from-amber-500 group-[.toast]:to-amber-600 group-[.toast]:text-white group-[.toast]:rounded-full group-[.toast]:px-4 group-[.toast]:py-1 group-[.toast]:shadow-sm group-[.toast]:hover:from-amber-600 group-[.toast]:hover:to-amber-700 group-[.toast]:transition-colors",
          cancelButton: "group-[.toast]:bg-stone-100 group-[.toast]:text-stone-600 group-[.toast]:rounded-full group-[.toast]:px-4 group-[.toast]:py-1 group-[.toast]:hover:bg-stone-200 group-[.toast]:transition-colors",
          error: "group-[.toaster]:text-rose-600 group-[.toaster]:border-rose-200 group-[.toaster]:bg-rose-50/95",
          success: "group-[.toaster]:text-emerald-700 group-[.toaster]:border-emerald-200 group-[.toaster]:bg-emerald-50/95",
          warning: "group-[.toaster]:text-amber-800 group-[.toaster]:border-amber-200 group-[.toaster]:bg-amber-50/95",
          info: "group-[.toaster]:text-blue-700 group-[.toaster]:border-blue-200 group-[.toaster]:bg-blue-50/95",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
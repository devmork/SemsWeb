import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/shared/lib/utils";

type PasswordInputProps = Omit<ComponentProps<"input">, "type">;

/**
 * Password field with a show/hide eye toggle. Drop-in replacement for
 * `<Input type="password" … />` — all input props (value, onChange, field
 * spreads, autoComplete, …) pass through unchanged.
 */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative flex items-center">
      <Input
        type={visible ? "text" : "password"}
        className={cn("flex-1 pr-10", className)}
        {...props}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="-ml-10 shrink-0 text-muted-foreground hover:text-foreground"
        onClick={() => setVisible((v) => !v)}>
        {visible ? (
          <EyeOff aria-hidden="true" />
        ) : (
          <Eye aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}

import { cn } from "@/lib/utils/cn";
import { INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from "./field-styles";

type TextInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export function TextInput({
  invalid = false,
  className = "",
  ...props
}: TextInputProps) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={cn(INPUT_BASE_CLASS, invalid && INPUT_ERROR_CLASS, className)}
    />
  );
}

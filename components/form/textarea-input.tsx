import { cn } from "@/lib/utils/cn";
import { INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from "./field-styles";

type TextareaInputProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export function TextareaInput({
  invalid = false,
  className = "",
  ...props
}: TextareaInputProps) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      className={cn(INPUT_BASE_CLASS, invalid && INPUT_ERROR_CLASS, "resize-y", className)}
    />
  );
}

import { cva } from "class-variance-authority"

export const toastVariants = cva(
  "rounded-lg p-4 shadow-md transition-all",
  {
    variants: {
      variant: {
        success: "bg-green-600 text-white",
        error: "bg-red-600 text-white",
        warning: "bg-yellow-500 text-black"
      }
    },
    defaultVariants: {
      variant: "success"
    }
  }
)

const buttonVariants = cva("inline-flex items-center", {
  variants: {
    size: {
      default:
        "h-8 gap-1.5 px-2.5",
      sm: "h-7 gap-1 px-2.5",
      icon: "size-8",
    },
  },
});

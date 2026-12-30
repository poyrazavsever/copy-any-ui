/* The names copy-any-ui's colours have in Tailwind classes. The values are in your global.css. */
const color = (name) => `hsl(var(--${name}) / <alpha-value>)`;
const pair = (name) => ({ DEFAULT: color(name), foreground: color(`${name}-foreground`) });

module.exports = {
  theme: {
    extend: {
      colors: {
        background: color("background"),
        foreground: color("foreground"),
        card: pair("card"),
        popover: pair("popover"),
        primary: pair("primary"),
        secondary: pair("secondary"),
        muted: pair("muted"),
        accent: pair("accent"),
        destructive: pair("destructive"),
        border: color("border"),
        input: color("input"),
        ring: color("ring"),
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
};

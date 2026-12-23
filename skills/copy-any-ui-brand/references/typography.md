# Typography

Type is most of what people see on a site, and the first thing that gives away a careless one.

## Choose

1. **Start from the job.** How much text is there, in which language, on which screens? The text face is the more important choice; pick it first.
2. **Write down the fonts you would pick by reflex** for this subject, and put them aside. Look for two or three others that fit the character and the references.
3. **One or two families.** One good family with real contrast in size and weight often beats a pair. In a pair, each has one job and they differ clearly.
4. **A loud display face is a spice.** Use it for the name and the largest headline on a page. Dish names, card titles, prices, dates, form labels and anything under about 28px go in the text face. A page where every title shouts has no headline.
5. **Set it in the real words** before deciding, at the real sizes, on a phone and a desktop.

## Check the letters

Do this for every family, by rendering and looking, not by trusting the font's page:

- **by looking, not only by script:** a font can contain a letter and still draw it wrong (one draws `ü` as a capital, one draws `₺` like a pound sign)
- every letter of the site's language, in capitals too. For Turkish: `ç ğ ı ö ş ü Ç Ğ İ Ö Ş Ü`
- the currency sign, digits and punctuation the page uses: `₺ € 0123456789 – ’ “ ” %`. Some fonts draw ₺ so it reads as a pound sign
- the weights you use really exist; the browser must not fake a bold or an italic

If a sign is missing or wrong, choose another font. Do not write around it.

Set `<html lang>` correctly, so capitals, hyphenation and quotes follow the language (`i` becomes `İ` in Turkish only when `lang="tr"`).

## A small scale

Decide the styles before building and use nothing else. Five to seven styles cover a whole site:

| Style | Phone | Desktop | Line height |
| --- | --- | --- | --- |
| Display (once per page) | 40–56px | 64–112px | 0.95–1.05 |
| Section title | 28–34px | 36–52px | 1.05–1.15 |
| Item title | 18–20px | 20–24px | 1.25 |
| Lead | 18px | 20–22px | 1.45 |
| Text | 16–17px | 17–18px | 1.5–1.65 |
| Small | 14px | 14px | 1.4 |

- **Clear steps.** Neighbouring styles differ by at least a fifth in size, or by weight or colour. 16, 17 and 18px side by side look like a mistake.
- **Two weights,** three at most.
- **Lines of 45–75 characters.** Text runs left; centre only a line or two.
- **Tighten large type, leave text alone.** Letter spacing of −0.01 to −0.03em on display sizes. Check that tall accents (`Ğ`, `İ`, `Ö`) and tails (`ğ`, `p`, `y`) are not cut or touching the next line.
- **Space belongs to the text below it.** The gap above a title is at least twice the gap under it.
- **Numbers that line up** (prices, times, tables): `font-variant-numeric: tabular-nums`, right aligned, one format everywhere.
- **Break headlines on purpose.** `text-wrap: balance`, and no single word alone on the last line.
- **Avoid by default:** small capitals with wide spacing above every title, all-capital sentences, grey text under 4.5:1, text on a busy picture.

## Look again

Count the size, weight and family combinations on the finished page. More than eight means the scale was not followed: merge them. Then squint at a screenshot: you should see one headline, a few titles and even text.

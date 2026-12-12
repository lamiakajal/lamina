# Showing Lamina inside another website

The site can be shown inside lamiakajal.com (and www.lamiakajal.com) with an iframe. Other websites cannot frame it, and the private `/admin` pages cannot be framed at all.

```html
<iframe
  src="https://lamina-lamiakajal.vercel.app"
  title="Lamina, an interactive ocean descent"
  allow="autoplay; fullscreen"
  loading="lazy"
  style="width:100%;height:80vh;border:0;border-radius:16px"
></iframe>
```

- Give it a tall box (at least 80% of the screen height) so there is room to scroll the dive.
- Scrolling inside an iframe scrolls the iframe, not the page around it. A button that opens the full site in a new tab is often nicer, especially on phones.
- Sound starts after the first tap inside the frame.
- To allow another domain, add it to the `frame-ancestors` line in `next.config.ts`.
